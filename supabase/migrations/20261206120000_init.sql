-- Huurbaken initial schema.
-- Security model:
--   * RLS is enabled on every table. The anon role gets no policies at all,
--     so the public website cannot read or write tables directly.
--   * Public lead submissions are inserted by a server action using the
--     service-role key, which bypasses RLS and never reaches the browser.
--   * Admins are authenticated users listed in public.admins; policies call
--     public.is_admin() so the rule lives in one place.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.leads (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  locale        text not null check (locale in ('nl', 'en')),
  owner_name    text not null check (char_length(owner_name) between 1 and 120),
  email         text not null check (char_length(email) between 3 and 254),
  phone         text check (char_length(phone) <= 30),
  property_type text not null check (property_type in ('single_family', 'apartment', 'multi_family', 'mixed_use', 'portfolio')),
  street        text check (char_length(street) <= 160),
  postcode      text not null check (char_length(postcode) between 4 and 10),
  city          text not null check (char_length(city) between 1 and 100),
  country       text not null default 'NL' check (country in ('NL', 'DE')),
  units         integer not null default 1 check (units between 1 and 1000),
  rental_status text not null check (rental_status in ('fully_rented', 'partially_rented', 'vacant')),
  monthly_rent  numeric(12, 2) check (monthly_rent >= 0),
  timeline      text not null check (timeline in ('asap', '3_months', '6_months', 'exploring')),
  message       text check (char_length(message) <= 2000),
  -- GDPR: a lead can only exist with explicit consent.
  consent       boolean not null check (consent),
  status        text not null default 'new' check (status in ('new', 'contacted', 'viewing', 'offer', 'bought', 'lost')),
  lat           double precision check (lat between -90 and 90),
  lng           double precision check (lng between -180 and 180)
);

create index leads_created_at_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status);

create table public.lead_notes (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete cascade,
  author_id  uuid references auth.users (id) on delete set null default auth.uid(),
  body       text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index lead_notes_lead_id_idx on public.lead_notes (lead_id, created_at);

create table public.lead_status_events (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  from_status text,
  to_status   text not null,
  changed_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index lead_status_events_lead_id_idx on public.lead_status_events (lead_id, created_at);

create table public.lead_photos (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid not null references public.leads (id) on delete cascade,
  storage_path text not null,
  created_at   timestamptz not null default now()
);
create index lead_photos_lead_id_idx on public.lead_photos (lead_id);

-- Submission attempts per hashed IP, for the public form's rate limit.
-- Only the service role touches this table.
create table public.lead_rate_limits (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  created_at timestamptz not null default now()
);
create index lead_rate_limits_ip_idx on public.lead_rate_limits (ip_hash, created_at desc);

-- ---------------------------------------------------------------------------
-- Helpers and triggers
-- ---------------------------------------------------------------------------

-- security definer: runs with the owner's rights so it can read admins even
-- though callers can't. Empty search_path prevents schema-hijacking tricks.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Every status change is logged automatically, whoever made it, so the
-- timeline can't be skipped by a buggy client.
create function public.log_lead_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    insert into public.lead_status_events (lead_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger leads_status_change
  before update on public.leads
  for each row execute function public.log_lead_status_change();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.admins              enable row level security;
alter table public.leads               enable row level security;
alter table public.lead_notes          enable row level security;
alter table public.lead_status_events  enable row level security;
alter table public.lead_photos         enable row level security;
alter table public.lead_rate_limits    enable row level security;

-- Belt and braces: anon has no table privileges at all, on top of RLS.
revoke all on public.admins, public.leads, public.lead_notes,
  public.lead_status_events, public.lead_photos, public.lead_rate_limits
  from anon;

-- admins: a signed-in user may see only their own row ("am I an admin?").
create policy "Users can see their own admin row"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- leads: admins read and update. No insert/delete policies: inserts come from
-- the server (service role) and leads are never deleted from the UI.
create policy "Admins can read leads"
  on public.leads for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can update leads"
  on public.leads for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- notes: admins read all notes and add notes as themselves.
create policy "Admins can read notes"
  on public.lead_notes for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can add notes as themselves"
  on public.lead_notes for insert to authenticated
  with check ((select public.is_admin()) and author_id = (select auth.uid()));

-- status events: read-only for admins; rows are written by the trigger.
create policy "Admins can read status events"
  on public.lead_status_events for select to authenticated
  using ((select public.is_admin()));

-- photos: admins read the metadata; uploads go through the server.
create policy "Admins can read lead photos"
  on public.lead_photos for select to authenticated
  using ((select public.is_admin()));

-- lead_rate_limits: no policies on purpose (service role only).
