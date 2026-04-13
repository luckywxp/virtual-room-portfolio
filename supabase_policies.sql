-- 1) Create table (run once)
create table if not exists public.site_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2) Enable Row Level Security
alter table public.site_content enable row level security;

-- 3) Remove old policies if exist
DROP POLICY IF EXISTS "Public can read published" ON public.site_content;
DROP POLICY IF EXISTS "Admin can read all" ON public.site_content;
DROP POLICY IF EXISTS "Only admin can insert" ON public.site_content;
DROP POLICY IF EXISTS "Only admin can update" ON public.site_content;
DROP POLICY IF EXISTS "Only admin can delete" ON public.site_content;

-- 4) Public can only read published row
create policy "Public can read published"
on public.site_content
for select
to anon, authenticated
using (id = 'published');

-- 5) Admin can read all rows (draft/published)
create policy "Admin can read all"
on public.site_content
for select
to authenticated
using (
  lower(coalesce(auth.jwt()->>'email','')) = 'wxp20022020@163.com'
);

-- 6) Only admin can write
create policy "Only admin can insert"
on public.site_content
for insert
to authenticated
with check (
  lower(coalesce(auth.jwt()->>'email','')) = 'wxp20022020@163.com'
);

create policy "Only admin can update"
on public.site_content
for update
to authenticated
using (
  lower(coalesce(auth.jwt()->>'email','')) = 'wxp20022020@163.com'
)
with check (
  lower(coalesce(auth.jwt()->>'email','')) = 'wxp20022020@163.com'
);

create policy "Only admin can delete"
on public.site_content
for delete
to authenticated
using (
  lower(coalesce(auth.jwt()->>'email','')) = 'wxp20022020@163.com'
);
