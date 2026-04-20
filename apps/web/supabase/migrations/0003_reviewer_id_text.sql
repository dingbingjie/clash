-- reviewer_id：与后台登录名（文本）一致，避免 uuid 与用户名混用
alter table public.aid_applications
  alter column reviewer_id type text using reviewer_id::text;
