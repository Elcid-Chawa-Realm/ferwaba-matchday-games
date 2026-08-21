create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'player' check (role in ('player', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

create policy "users read own role" on public.user_roles
  for select using (auth.uid() = user_id);

-- Assign an administrator after creating their account in Supabase Auth:
-- update public.user_roles set role = 'admin' where user_id = '<auth user id>';

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;