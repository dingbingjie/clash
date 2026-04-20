-- 「悦语」v2 迁移 · 方向调整：听障康复 → 困境青少年 AI 学习陪伴
-- 本迁移做两件事：
--   A. 修正 kpi_snapshots / referral_codes 的枚举与字段命名（对齐 v2 schema）
--   B. 新增 v2 业务核心表：儿童档案 / 学习会话 / 大学生结对 / 风险预警 / 敏感信息访问审计
-- 所有新表默认 RLS deny-all，应用层通过 service-role 写入，Row-Level 策略在 0003 中按角色细化。

-- ──────────────────────────────────────────────────────────
-- A1. referral_codes.org_type：旧 5 值 → 新 6 值
-- ──────────────────────────────────────────────────────────
alter table public.referral_codes
  drop constraint if exists referral_codes_org_type_check;

update public.referral_codes
   set org_type = case org_type
     when 'cdpf' then 'civil_affairs'
     when 'orphanage' then 'welfare_home'
     when 'special_school' then 'school'
     when 'hospital' then 'civil_affairs'
     else org_type
   end
 where org_type in ('cdpf', 'orphanage', 'special_school', 'hospital');

alter table public.referral_codes
  add constraint referral_codes_org_type_check
  check (org_type in (
    'civil_affairs',
    'welfare_home',
    'school',
    'village_committee',
    'foundation',
    'other'
  ));

-- 升级 / 替换 seed 数据
insert into public.referral_codes (code, organization, org_type, monthly_quota, remaining_quota)
values
  ('MZ-BJ-001',   '北京市民政局儿童福利处',   'civil_affairs',     100, 80),
  ('GX-ZC-034',   '广西来宾县儿童福利院',     'welfare_home',      30,  25),
  ('GZ-EDU-012',  '贵州毕节市寄宿学校联盟',   'school',            40,  32),
  ('YN-VIL-088',  '云南昭通市大关县儿童主任站', 'village_committee', 60,  58),
  ('DEMO-CODE',   '演示推荐码（评委可用）',   'other',             999, 999)
on conflict (code) do update
  set organization = excluded.organization,
      org_type     = excluded.org_type,
      monthly_quota = excluded.monthly_quota,
      updated_at = now();

-- ──────────────────────────────────────────────────────────
-- A2. kpi_snapshots：B 端字段迁移 + KPI 语义迁移
-- ──────────────────────────────────────────────────────────
alter table public.kpi_snapshots
  add column if not exists partner_welfare_homes int not null default 0,
  add column if not exists partner_foundations   int not null default 0,
  add column if not exists study_sessions_month  int not null default 0,
  add column if not exists volunteer_calls_month int not null default 0;

update public.kpi_snapshots
   set partner_welfare_homes = coalesce(partner_clinics, 0),
       partner_foundations   = coalesce(partner_hospitals, 0),
       study_sessions_month  = coalesce(training_sessions_month, 0),
       volunteer_calls_month = coalesce(reports_generated_month, 0)
 where partner_welfare_homes = 0
   and partner_foundations   = 0;

-- 保留旧列以确保向后兼容；下一次迁移再 drop
-- （若此库是全新部署，可手动执行：
--   alter table public.kpi_snapshots
--     drop column partner_clinics,
--     drop column partner_hospitals,
--     drop column training_sessions_month,
--     drop column reports_generated_month;）

-- ──────────────────────────────────────────────────────────
-- B1. 儿童档案（核心）
-- 用于家长端 / 学生端 / 机构端三端共享，公益身份审核通过后自动创建。
-- ──────────────────────────────────────────────────────────
create table if not exists public.children (
  id uuid primary key default uuid_generate_v4(),
  nickname text not null,
  /** 月龄（出生日期只在审核环节保留，平台长期只存月龄） */
  age_months int not null check (age_months between 12 and 216),
  grade_level text not null check (grade_level in (
    'preschool','grade1','grade2','grade3','grade4','grade5','grade6',
    'junior1','junior2','junior3','other'
  )),
  custody_status text not null check (custody_status in (
    'left_behind_both','left_behind_one','fact_orphan','institution',
    'low_income','disability_family','major_illness','other'
  )),
  caregiver text not null check (caregiver in (
    'grandparents','relative','institution','self','parent_single','other'
  )),
  /** 所属公益申请；一个申请可对应一个孩子 */
  application_id uuid references public.aid_applications(id),
  /** 加入的机构（福利院 / 寄宿学校），可空（留守儿童走 B 线家长订阅时为空） */
  organization_ref text,
  /** 付费来源：aid（公益身份）/ parent_paid（家长订阅）/ institution_paid（机构付费） */
  payer text not null default 'aid' check (payer in ('aid', 'parent_paid', 'institution_paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_children_application on public.children(application_id);
create index if not exists idx_children_org        on public.children(organization_ref);

alter table public.children enable row level security;
create policy "deny all by default" on public.children
  as restrictive using (false) with check (false);

-- ──────────────────────────────────────────────────────────
-- B2. 学习会话（AI 拍照辅导 + 兴趣课 + 打卡共用）
-- 只存结构化记录，不存音频 / 原图；图片应只保留短期签名 URL。
-- ──────────────────────────────────────────────────────────
create table if not exists public.study_sessions (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references public.children(id) on delete cascade,
  kind text not null check (kind in ('homework', 'reading', 'interest', 'checkin')),
  subject text check (subject in ('math','chinese','english','science','other')),
  /** OCR 原文（已经内容安全过滤） */
  question_text text,
  /** AI 输出摘要（只存 topic + steps 摘要，不存完整对话） */
  summary jsonb,
  /** provider 标记：mock / deepseek / qianwen 等 */
  ai_provider text,
  /** 时长（毫秒） */
  duration_ms int,
  /** 安全事件标志，供风控查询 */
  safety_flagged boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_sessions_child_time
  on public.study_sessions (child_id, created_at desc);

alter table public.study_sessions enable row level security;
create policy "deny all by default" on public.study_sessions
  as restrictive using (false) with check (false);

-- ──────────────────────────────────────────────────────────
-- B3. 大学生志愿者 + 1v1 结对关系
-- ──────────────────────────────────────────────────────────
create table if not exists public.volunteers (
  id uuid primary key default uuid_generate_v4(),
  real_name text not null,
  phone text not null,
  id_card_hash text not null,         -- 身份证号 SHA-256，不存明文
  university text not null,
  college text,
  student_id text,                    -- 学号（用于校方确认）
  bg_check_passed boolean not null default false,
  bg_check_at timestamptz,
  status text not null default 'pending' check (status in
    ('pending', 'active', 'suspended', 'retired')),
  consent_record_url text,            -- 录像授权签署留档
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_volunteers_status on public.volunteers(status);

alter table public.volunteers enable row level security;
create policy "deny all by default" on public.volunteers
  as restrictive using (false) with check (false);

create table if not exists public.volunteer_pairings (
  id uuid primary key default uuid_generate_v4(),
  volunteer_id uuid not null references public.volunteers(id),
  child_id uuid not null references public.children(id),
  status text not null default 'active' check (status in ('active','paused','ended')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  unique (volunteer_id, child_id, started_at)
);
create index if not exists idx_pairings_child on public.volunteer_pairings(child_id);
create index if not exists idx_pairings_vol   on public.volunteer_pairings(volunteer_id);

alter table public.volunteer_pairings enable row level security;
create policy "deny all by default" on public.volunteer_pairings
  as restrictive using (false) with check (false);

-- ──────────────────────────────────────────────────────────
-- B4. 大学生通话记录（视频 / 语音）
-- 合规要求：全程录音录像；录像存储 ≥ 6 个月；家长可申请调取。
-- ──────────────────────────────────────────────────────────
create table if not exists public.volunteer_calls (
  id uuid primary key default uuid_generate_v4(),
  pairing_id uuid not null references public.volunteer_pairings(id),
  child_id uuid not null references public.children(id),
  volunteer_id uuid not null references public.volunteers(id),
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_seconds int,
  /** 通话录像对象存储路径（OSS 私有桶，仅签名访问） */
  record_oss_key text,
  /** 自动转写后的文本（用于内容安全复核） */
  transcript_summary text,
  safety_flagged boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_calls_child_time
  on public.volunteer_calls (child_id, started_at desc);

alter table public.volunteer_calls enable row level security;
create policy "deny all by default" on public.volunteer_calls
  as restrictive using (false) with check (false);

-- ──────────────────────────────────────────────────────────
-- B5. 风险预警（自伤 / 被欺凌 / 久未登录 / 志愿者不当言行）
-- ──────────────────────────────────────────────────────────
create table if not exists public.risk_alerts (
  id bigserial primary key,
  child_id uuid references public.children(id),
  volunteer_id uuid references public.volunteers(id),
  category text not null check (category in (
    'self_harm','violence','sexual_abuse','bullying',
    'inactive','volunteer_misconduct','device_issue','other'
  )),
  severity text not null check (severity in ('info','warn','critical')),
  source text not null check (source in (
    'ai_content_filter','volunteer_report','caregiver_report',
    'auto_behavior','manual'
  )),
  payload jsonb,
  handled_by text,
  handled_at timestamptz,
  /** 联动记录：是否通知未成年人保护中心 / 报警 */
  external_escalation jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_risk_severity_time
  on public.risk_alerts (severity, created_at desc);

alter table public.risk_alerts enable row level security;
create policy "deny all by default" on public.risk_alerts
  as restrictive using (false) with check (false);

-- ──────────────────────────────────────────────────────────
-- B6. 敏感信息访问审计（监管必查）
-- 只要运营 / 治疗师 / 志愿者访问儿童敏感字段（身份证、住址、原始音视频），
-- 必须在这里留下"谁 / 何时 / 访问了什么 / 为什么"的痕迹。
-- ──────────────────────────────────────────────────────────
create table if not exists public.sensitive_access_logs (
  id bigserial primary key,
  actor_id text not null,
  actor_role text not null,          -- admin / reviewer / volunteer / therapist …
  target_kind text not null,         -- child / volunteer / call_recording / …
  target_id text not null,
  field_accessed text not null,      -- "id_card" / "call_record_oss" / "address" …
  reason text not null,              -- 业务场景描述
  accessed_at timestamptz not null default now()
);
create index if not exists idx_sal_target
  on public.sensitive_access_logs (target_kind, target_id, accessed_at desc);
create index if not exists idx_sal_actor
  on public.sensitive_access_logs (actor_id, accessed_at desc);

alter table public.sensitive_access_logs enable row level security;
create policy "deny all by default" on public.sensitive_access_logs
  as restrictive using (false) with check (false);
-- 规定：此表不允许 delete，仅 service-role 可 insert（由应用层强制）。

-- ──────────────────────────────────────────────────────────
-- B7. 订阅（留守儿童父母 / 机构席位）
-- 含"幽灵订阅"：公益身份对应 payer='aid' 的记录，金额为 0，
-- 前端不展示任何付费 / 升级按钮。
-- ──────────────────────────────────────────────────────────
create table if not exists public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid not null references public.children(id) on delete cascade,
  payer_kind text not null check (payer_kind in ('aid','parent','institution','foundation')),
  plan_code text not null,            -- e.g. "parent_basic_99"、"institution_welfare_home"
  amount_cny numeric(10, 2) not null default 0,
  status text not null default 'active' check (status in ('active','paused','canceled','expired')),
  /** 微信支付 / 支付宝订单号，或基金会拨款凭证号 */
  external_order_id text,
  started_at timestamptz not null default now(),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_subs_child on public.subscriptions(child_id, status);

alter table public.subscriptions enable row level security;
create policy "deny all by default" on public.subscriptions
  as restrictive using (false) with check (false);

-- ──────────────────────────────────────────────────────────
-- 完成标记
-- ──────────────────────────────────────────────────────────
comment on table public.children is 'v2 儿童档案（单 child 对应 1 申请 / 1+ 订阅 / 1+ 结对）';
comment on table public.study_sessions is 'v2 AI 拍照辅导 / 兴趣课 / 打卡 结构化记录';
comment on table public.volunteer_pairings is 'v2 大学生 ↔ 儿童 1v1 结对';
comment on table public.sensitive_access_logs is 'v2 未成年人敏感字段访问审计（监管强制）';
