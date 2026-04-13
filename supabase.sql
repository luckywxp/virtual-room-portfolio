-- virtual-room-portfolio: public read + admin-only edit + draft/publish

create table if not exists public.site_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- 清理旧策略（可重复执行）
drop policy if exists "public can read published" on public.site_content;
drop policy if exists "admin can edit draft and published" on public.site_content;

-- 公开只读：仅允许读取 published 这行
create policy "public can read published"
on public.site_content
for select
to anon, authenticated
using (id = 'published');

-- 仅管理员可写：把 admin@example.com 改成你的邮箱
create policy "admin can edit draft and published"
on public.site_content
for all
to authenticated
using (
  auth.jwt() ->> 'email' = 'admin@example.com'
  and id in ('draft', 'published')
)
with check (
  auth.jwt() ->> 'email' = 'admin@example.com'
  and id in ('draft', 'published')
);

-- 初始化数据（可选）
-- 如果你以前用的是 id='main'，把它迁到 published/draft
insert into public.site_content (id, content, updated_at)
select 'published', content, now()
from public.site_content
where id = 'main'
on conflict (id) do nothing;

insert into public.site_content (id, content, updated_at)
select 'draft', content, now()
from public.site_content
where id = 'published'
on conflict (id) do nothing;
