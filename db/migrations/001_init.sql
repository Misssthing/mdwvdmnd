-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Admins table to gate moderation actions
create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text not null check (role in ('admin', 'moderator')),
  created_at timestamptz not null default now()
);

-- Core nominations table
create table if not exists nominations (
  id uuid primary key default gen_random_uuid(),
  colleague_name text not null,
  company_name text,
  company_public boolean default false,
  department text,
  month text not null,
  title text,
  story text not null,
  photo_url text not null,
  submitter_name text,
  submitter_public boolean default false,
  submitter_email text not null,
  status text not null check (status in ('pending', 'approved', 'rejected')) default 'pending',
  reject_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ip_hash text,
  reports_count int not null default 0,
  moderation_notes text,
  is_deleted boolean not null default false
);

-- Reported content
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  nomination_id uuid references nominations (id) on delete cascade,
  reason text,
  details text,
  reporter_email text,
  created_at timestamptz not null default now(),
  status text not null default 'open'
);

-- Audit log for moderation updates
create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  nomination_id uuid references nominations (id) on delete set null,
  actor_user_id uuid,
  action text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

-- Removal / deletion requests from subjects
create table if not exists removal_requests (
  id uuid primary key default gen_random_uuid(),
  nomination_id uuid references nominations (id) on delete set null,
  requester_email text not null,
  details text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Trigger to keep updated_at fresh
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_set_updated_at on nominations;
create trigger trg_set_updated_at
before update on nominations
for each row
execute function set_updated_at();

-- Helper to check admin/mod roles from JWT email claim
create or replace function is_admin_or_moderator()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from admins a
    where a.email = coalesce(auth.jwt() ->> 'email', '')
      and a.role in ('admin', 'moderator')
  );
$$;

-- Enable row level security
alter table admins enable row level security;
alter table nominations enable row level security;
alter table reports enable row level security;
alter table audit_log enable row level security;
alter table removal_requests enable row level security;

-- Policies: admins table (only admins can read/write)
drop policy if exists admins_read on admins;
create policy admins_read on admins
  for select using (is_admin_or_moderator());
drop policy if exists admins_write on admins;
create policy admins_write on admins
  for all using (is_admin_or_moderator()) with check (true);

-- Policies: nominations
drop policy if exists nominations_public_read on nominations;
create policy nominations_public_read on nominations
  for select using (status = 'approved' and not is_deleted);

drop policy if exists nominations_public_insert on nominations;
create policy nominations_public_insert on nominations
  for insert
  with check (status = 'pending' and not is_deleted);

drop policy if exists nominations_admin_update on nominations;
create policy nominations_admin_update on nominations
  for update using (is_admin_or_moderator()) with check (true);

drop policy if exists nominations_admin_delete on nominations;
create policy nominations_admin_delete on nominations
  for delete using (is_admin_or_moderator());

-- Policies: reports
drop policy if exists reports_public_insert on reports;
create policy reports_public_insert on reports
  for insert with check (true);

drop policy if exists reports_admin_read on reports;
create policy reports_admin_read on reports
  for select using (is_admin_or_moderator());

drop policy if exists reports_admin_update on reports;
create policy reports_admin_update on reports
  for update using (is_admin_or_moderator()) with check (true);

drop policy if exists reports_admin_delete on reports;
create policy reports_admin_delete on reports
  for delete using (is_admin_or_moderator());

-- Policies: audit_log (admin only)
drop policy if exists audit_log_admin_read on audit_log;
create policy audit_log_admin_read on audit_log
  for select using (is_admin_or_moderator());

drop policy if exists audit_log_admin_write on audit_log;
create policy audit_log_admin_write on audit_log
  for all using (is_admin_or_moderator()) with check (true);

-- Policies: removal_requests
drop policy if exists removal_requests_public_insert on removal_requests;
create policy removal_requests_public_insert on removal_requests
  for insert with check (true);

drop policy if exists removal_requests_admin_read on removal_requests;
create policy removal_requests_admin_read on removal_requests
  for select using (is_admin_or_moderator());

drop policy if exists removal_requests_admin_update on removal_requests;
create policy removal_requests_admin_update on removal_requests
  for update using (is_admin_or_moderator()) with check (true);

drop policy if exists removal_requests_admin_delete on removal_requests;
create policy removal_requests_admin_delete on removal_requests
  for delete using (is_admin_or_moderator());

-- Indexes to keep lookups snappy
create index if not exists nominations_status_idx on nominations (status);
create index if not exists nominations_month_idx on nominations (month);
create index if not exists nominations_created_idx on nominations (created_at desc);
create index if not exists reports_nomination_idx on reports (nomination_id);
create index if not exists removal_requests_nomination_idx on removal_requests (nomination_id);

-- Storage bucket (private by default)
insert into storage.buckets (id, name, public)
values ('nominations', 'nominations', false)
on conflict (id) do nothing;
