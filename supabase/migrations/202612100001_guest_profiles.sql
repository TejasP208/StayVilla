create table if not exists public.guest_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  phone text not null default '',
  last_sign_in_at timestamptz not null
);

alter table public.guest_profiles enable row level security;
revoke all on public.guest_profiles from anon;
grant select, insert, update on public.guest_profiles to authenticated;

create policy "Guests read their profile" on public.guest_profiles
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Guests insert their profile" on public.guest_profiles
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "Guests update their profile" on public.guest_profiles
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
