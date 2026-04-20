-- 「悦语」公益官网核心表结构（Phase 1）
-- 说明：所有表默认开启 RLS；写入只允许 service-role / 后台已登录管理员。

create extension if not exists "uuid-ossp";

-- ──────────────────────────────────────────────────────────
-- 公益身份申请
-- ──────────────────────────────────────────────────────────
create table if not exists public.aid_applications (
  id uuid primary key default uuid_generate_v4(),
  channel text not null check (channel in ('referral', 'document', 'pledge')),
  payload jsonb not null,
  status text not null check (
    status in (
      'auto_approved',
      'pending_review',
      'pending_audit',
      'approved',
      'rejected',
      'revoked'
    )
  ),
  reviewer_id uuid,
  review_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  audit_called_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_aid_applications_status
  on public.aid_applications (status, submitted_at desc);

create index if not exists idx_aid_applications_channel
  on public.aid_applications (channel);

alter table public.aid_applications enable row level security;

-- 默认拒绝读写；后台管理员策略后续添加
create policy "deny all by default"
  on public.aid_applications
  as restrictive
  using (false)
  with check (false);

-- ──────────────────────────────────────────────────────────
-- 机构推荐码
-- ──────────────────────────────────────────────────────────
create table if not exists public.referral_codes (
  code text primary key,
  organization text not null,
  org_type text not null check (
    org_type in ('cdpf', 'special_school', 'orphanage', 'hospital', 'other')
  ),
  monthly_quota int not null default 0,
  remaining_quota int not null default 0,
  status text not null default 'active' check (status in ('active', 'paused', 'expired')),
  contact_name text,
  contact_phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.referral_codes enable row level security;

create policy "deny all by default"
  on public.referral_codes
  as restrictive
  using (false)
  with check (false);

-- 配额扣减原子操作
create or replace function public.decrement_referral_quota(p_code text)
returns void
language plpgsql
security definer
as $$
begin
  update public.referral_codes
     set remaining_quota = greatest(remaining_quota - 1, 0),
         updated_at = now()
   where code = p_code
     and status = 'active'
     and remaining_quota > 0;
end;
$$;

-- 月度重置（cron 调度方式由运维配置）
create or replace function public.reset_referral_quota_monthly()
returns void
language sql
security definer
as $$
  update public.referral_codes
     set remaining_quota = monthly_quota,
         updated_at = now()
   where status = 'active';
$$;

-- ──────────────────────────────────────────────────────────
-- KPI 快照（每日 / 每小时由后台任务写入）
-- ──────────────────────────────────────────────────────────
create table if not exists public.kpi_snapshots (
  id bigserial primary key,
  total_aid_users int not null,
  monthly_new_aid_users int not null,
  total_paid_users int not null,
  partner_schools int not null default 0,
  partner_clinics int not null default 0,
  partner_hospitals int not null default 0,
  cost_coverage_rate numeric(6, 4) not null,
  aid_reserve_cny bigint not null,
  per_aid_user_monthly_cost_cny numeric(10, 2) not null,
  training_sessions_month int not null default 0,
  reports_generated_month int not null default 0,
  captured_at timestamptz not null default now()
);

create index if not exists idx_kpi_snapshots_captured_at
  on public.kpi_snapshots (captured_at desc);

alter table public.kpi_snapshots enable row level security;

-- KPI 快照对外公开（只读）
create policy "public read kpi"
  on public.kpi_snapshots
  for select
  using (true);

-- ──────────────────────────────────────────────────────────
-- 月报
-- ──────────────────────────────────────────────────────────
create table if not exists public.monthly_reports (
  month text primary key, -- "YYYY-MM"
  payload jsonb not null,
  audited_by text,
  published_at timestamptz not null default now()
);

alter table public.monthly_reports enable row level security;

create policy "public read monthly_reports"
  on public.monthly_reports
  for select
  using (true);

-- ──────────────────────────────────────────────────────────
-- B 端咨询
-- ──────────────────────────────────────────────────────────
create table if not exists public.business_inquiries (
  id uuid primary key default uuid_generate_v4(),
  partner_type text not null,
  payload jsonb not null,
  status text not null default 'new' check (
    status in ('new', 'contacted', 'mou_signed', 'closed_won', 'closed_lost')
  ),
  assignee text,
  follow_up_at timestamptz,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_business_inquiries_status
  on public.business_inquiries (status, submitted_at desc);

alter table public.business_inquiries enable row level security;

create policy "deny all by default"
  on public.business_inquiries
  as restrictive
  using (false)
  with check (false);

-- ──────────────────────────────────────────────────────────
-- 审计日志（任何对申请/推荐码/月报的写操作都记录）
-- ──────────────────────────────────────────────────────────
create table if not exists public.audit_logs (
  id bigserial primary key,
  actor text not null,
  action text not null,
  entity text not null,
  entity_id text,
  diff jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_entity
  on public.audit_logs (entity, entity_id, created_at desc);

alter table public.audit_logs enable row level security;

create policy "deny all by default"
  on public.audit_logs
  as restrictive
  using (false)
  with check (false);

-- ──────────────────────────────────────────────────────────
-- Storage：证件文件桶（前端上传用）
-- 该桶应在 Supabase 控制台手动创建：
--   名称：aid-documents
--   公开：否
--   仅签名 URL 可访问
-- ──────────────────────────────────────────────────────────

-- 推荐码 seed 数据（演示用）
insert into public.referral_codes (code, organization, org_type, monthly_quota, remaining_quota)
values
  ('SZ-RES-001', '深圳市残疾人联合会', 'cdpf', 100, 80),
  ('GZ-SCH-007', '广州市启聪学校', 'special_school', 30, 25),
  ('BJ-HOS-021', '北京同仁医院耳鼻喉科', 'hospital', 20, 12),
  ('DEMO-CODE',  '演示推荐码（评委可用）', 'other', 999, 999)
on conflict (code) do nothing;
