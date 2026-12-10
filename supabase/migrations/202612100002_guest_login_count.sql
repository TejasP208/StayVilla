begin;

alter table public.guest_profiles
  add column if not exists login_count bigint not null default 0;

create table if not exists public.bookstay_counted_sessions (
  session_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade
);

alter table public.bookstay_counted_sessions enable row level security;
revoke all on public.bookstay_counted_sessions from public, anon, authenticated;
revoke insert, update on public.guest_profiles from public, anon, authenticated;

create or replace function public.record_bookstay_sign_in()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  guest_id uuid := auth.uid();
  login_session_id uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
begin
  if guest_id is null or login_session_id is null then
    raise exception 'A verified Supabase session is required' using errcode = '42501';
  end if;

  insert into public.bookstay_counted_sessions (session_id, user_id)
  values (login_session_id, guest_id)
  on conflict (session_id) do nothing;

  if not found then
    return;
  end if;

  insert into public.guest_profiles (user_id, email, phone, last_sign_in_at, login_count)
  select id,
    case when email_confirmed_at is not null then coalesce(email, '') else '' end,
    case when phone_confirmed_at is not null then coalesce(phone, '') else '' end,
    now(), 1
  from auth.users where id = guest_id
  on conflict (user_id) do update set
    email = excluded.email,
    phone = excluded.phone,
    last_sign_in_at = greatest(public.guest_profiles.last_sign_in_at, excluded.last_sign_in_at),
    login_count = public.guest_profiles.login_count + 1;
end;
$$;

revoke all on function public.record_bookstay_sign_in() from public, anon;
grant execute on function public.record_bookstay_sign_in() to authenticated;

commit;
