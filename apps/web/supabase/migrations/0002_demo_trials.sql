-- Phase 3 · AI 评测 Demo 体验埋点
-- 仅保存匿名分数指标，不保存音频原文件

create table if not exists public.demo_trials (
  id text primary key,
  session_id text not null,
  vocab_slug text not null,
  overall int not null check (overall between 0 and 100),
  dimensions jsonb not null,
  duration_ms int not null,
  user_agent text,
  referer text,
  converted_to_apply boolean default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_demo_trials_created_at
  on public.demo_trials (created_at desc);

create index if not exists idx_demo_trials_session
  on public.demo_trials (session_id);

create index if not exists idx_demo_trials_vocab
  on public.demo_trials (vocab_slug);

alter table public.demo_trials enable row level security;

-- 禁止匿名读取（只有 service-role 后台可读）
create policy "deny all by default"
  on public.demo_trials
  as restrictive
  using (false)
  with check (false);
