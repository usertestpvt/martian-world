-- Run this in Supabase → SQL Editor.
-- Then create your admin account in Supabase → Authentication → Users.
-- Link records are owned by the signed-in admin. Public visitors can read active links.

create table if not exists public.martian_links (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  destination_url text not null,
  description text default '',
  is_active boolean not null default true,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists martian_links_code_owner_unique
  on public.martian_links (upper(code), created_by);

alter table public.martian_links enable row level security;

drop policy if exists "Anyone can read active links" on public.martian_links;
create policy "Anyone can read active links"
  on public.martian_links for select
  using (is_active = true or auth.uid() = created_by);

drop policy if exists "Admins can add their links" on public.martian_links;
create policy "Admins can add their links"
  on public.martian_links for insert
  with check (auth.uid() = created_by);

drop policy if exists "Admins can update their links" on public.martian_links;
create policy "Admins can update their links"
  on public.martian_links for update
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

drop policy if exists "Admins can delete their links" on public.martian_links;
create policy "Admins can delete their links"
  on public.martian_links for delete
  using (auth.uid() = created_by);

create index if not exists martian_links_active_idx
  on public.martian_links (is_active);
