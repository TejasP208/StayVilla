begin;

create table public.guest_bookings (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  booking jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.guest_bookings enable row level security;
revoke all on public.guest_bookings from public, anon, authenticated;
grant select on public.guest_bookings to authenticated;

create policy "Guests read their own bookings" on public.guest_bookings
  for select to authenticated using (user_id = (select auth.uid()));

create function public.save_bookstay_demo_booking(booking_data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  guest_id uuid := auth.uid();
  phone_number text;
begin
  select phone into phone_number from auth.users
  where id = guest_id and phone_confirmed_at is not null;
  if phone_number is null or regexp_replace(phone_number, '^\+', '') <>
    ('91' || coalesce(booking_data ->> 'guestPhone', '')) then
    raise exception 'Verify the booking mobile number first' using errcode = '42501';
  end if;

  if coalesce(booking_data ->> 'id', '') !~ '^guest-[0-9a-f-]{36}$'
    or nullif(trim(booking_data ->> 'guestName'), '') is null then
    raise exception 'Invalid booking details' using errcode = '22023';
  end if;

  insert into public.guest_bookings (id, user_id, booking)
  values (booking_data ->> 'id', guest_id, booking_data || '{"demo":true}'::jsonb);
end;
$$;

revoke all on function public.save_bookstay_demo_booking(jsonb) from public, anon;
grant execute on function public.save_bookstay_demo_booking(jsonb) to authenticated;

commit;
