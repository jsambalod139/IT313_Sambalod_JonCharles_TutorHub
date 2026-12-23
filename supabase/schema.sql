-- Tutoring sessions

create table sessions (
  id bigint generated always as identity primary key,
  subject text not null,
  tutor text not null,
  category text not null,
  description text not null,
  day text not null,
  start_time text not null,
  end_time text not null,
  room text not null,
  lat double precision not null,
  lng double precision not null,
  seats int not null,
  color text not null
);

alter table sessions enable row level security;

create policy "Anyone can read sessions"
on sessions
for select
to anon, authenticated
using (true);


-- Student bookings

create table bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users(id),
  session_id bigint not null references sessions(id),
  student_id text not null,
  topic text not null,
  checked_in boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

alter table bookings enable row level security;


-- Manual API permissions

grant usage on schema public to anon, authenticated;

grant select on table public.sessions
to anon, authenticated;