-- Run this whole file once in Supabase -> SQL Editor
create table clubs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text default ''
);
create table club_admins (
  club_id uuid references clubs(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  primary key (club_id, user_id)
);
create table events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references clubs(id) on delete cascade not null,
  title text not null,
  description text default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  venue text default '',
  mode text default 'offline' check (mode in ('offline','online')),
  eligibility text default 'Open to all IITD students',
  reg_deadline timestamptz,
  poster_url text,
  created_at timestamptz default now()
);
create table registrations (
  event_id uuid references events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  user_email text,
  created_at timestamptz default now(),
  primary key (event_id, user_id)
);
create table results (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  rank int not null,
  participant text not null,
  note text default ''
);
create table certificates (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  recipient_email text not null,
  file_url text not null
);

create or replace function is_club_admin(cid uuid) returns boolean
language sql security definer as $$
  select exists (select 1 from club_admins where club_id = cid and user_id = auth.uid());
$$;

alter table clubs enable row level security;
alter table club_admins enable row level security;
alter table events enable row level security;
alter table registrations enable row level security;
alter table results enable row level security;
alter table certificates enable row level security;

create policy "clubs readable" on clubs for select using (true);
create policy "events readable" on events for select using (true);
create policy "results readable" on results for select using (true);
create policy "own admin rows" on club_admins for select using (user_id = auth.uid());

create policy "admins insert events" on events for insert with check (is_club_admin(club_id));
create policy "admins update events" on events for update using (is_club_admin(club_id));
create policy "admins delete events" on events for delete using (is_club_admin(club_id));

create policy "own registrations read" on registrations for select using (user_id = auth.uid()
  or exists (select 1 from events e where e.id = event_id and is_club_admin(e.club_id)));
create policy "register self" on registrations for insert with check (user_id = auth.uid());
create policy "unregister self" on registrations for delete using (user_id = auth.uid());

create policy "admins manage results" on results for all
  using (exists (select 1 from events e where e.id = event_id and is_club_admin(e.club_id)))
  with check (exists (select 1 from events e where e.id = event_id and is_club_admin(e.club_id)));

create policy "certs read own or admin" on certificates for select using (
  recipient_email = (auth.jwt() ->> 'email')
  or exists (select 1 from events e where e.id = event_id and is_club_admin(e.club_id)));
create policy "admins issue certs" on certificates for insert
  with check (exists (select 1 from events e where e.id = event_id and is_club_admin(e.club_id)));

-- Public bucket for posters + certificates
insert into storage.buckets (id, name, public) values ('media','media', true) on conflict do nothing;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media signed-in upload" on storage.objects for insert to authenticated with check (bucket_id = 'media');

-- Seed clubs (edit freely)
insert into clubs (slug, name, description) values
 ('lit-club','Literary Club','Debates, poetry, quizzes and writing events'),
 ('pclub','Programming Club','Hackathons, CP contests and dev workshops'),
 ('music-club','Music Club','Jam sessions, battle of bands and concerts');

-- MAKE SOMEONE A CLUB ADMIN (run after they have logged in once):
-- insert into club_admins (club_id, user_id)
-- select c.id, u.id from clubs c, auth.users u
-- where c.slug = 'lit-club' and u.email = 'abc123456@iitd.ac.in';
