-- Ledger.Private initial PostgreSQL schema
-- Every record is isolated by auth.uid(); no public access is granted.

create extension if not exists pgcrypto;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 200),
  phone text,
  email text,
  website text,
  address text,
  city text,
  state text,
  category text,
  logo_path text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id)
);
create unique index if not exists companies_owner_name_uq
  on public.companies (owner_id, lower(trim(name)));
create index if not exists companies_owner_updated_idx
  on public.companies (owner_id, updated_at desc);

create table if not exists public.workers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid not null,
  full_name text not null check (char_length(trim(full_name)) between 1 and 200),
  phone text,
  email text,
  designation text,
  birthday date,
  photo_path text,
  notes text,
  birthday_whatsapp_opt_in boolean not null default false,
  birthday_greeting_enabled boolean not null default false,
  birthday_greeting_template text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  foreign key (company_id, owner_id) references public.companies(id, owner_id) on delete restrict
);
create index if not exists workers_owner_company_idx on public.workers(owner_id, company_id);
create index if not exists workers_owner_birthday_idx on public.workers(owner_id, birthday);

create table if not exists public.correspondence (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid,
  worker_id uuid,
  communication_type text not null check (communication_type in ('official','unofficial')),
  direction text not null check (direction in ('received','sent','internal')),
  channel text not null default 'other' check (channel in ('letter','email','phone','whatsapp','meeting','other')),
  subject text not null check (char_length(trim(subject)) between 1 and 250),
  reference_number text,
  communication_date date not null default current_date,
  summary text,
  follow_up_at timestamptz,
  status text not null default 'recorded' check (status in ('recorded','follow_up','completed','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  foreign key (company_id, owner_id) references public.companies(id, owner_id) on delete set null (company_id),
  foreign key (worker_id, owner_id) references public.workers(id, owner_id) on delete set null (worker_id)
);
create index if not exists correspondence_owner_date_idx on public.correspondence(owner_id, communication_date desc);
create index if not exists correspondence_owner_followup_idx on public.correspondence(owner_id, follow_up_at) where follow_up_at is not null;

create table if not exists public.diary_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid,
  worker_id uuid,
  title text not null check (char_length(trim(title)) between 1 and 250),
  body text not null,
  happened_at timestamptz not null default now(),
  is_important boolean not null default false,
  reminder_at timestamptz,
  reminder_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  foreign key (company_id, owner_id) references public.companies(id, owner_id) on delete set null (company_id),
  foreign key (worker_id, owner_id) references public.workers(id, owner_id) on delete set null (worker_id)
);
create index if not exists diary_owner_happened_idx on public.diary_notes(owner_id, happened_at desc);
create index if not exists diary_owner_reminder_idx on public.diary_notes(owner_id, reminder_at) where reminder_at is not null;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid,
  worker_id uuid,
  correspondence_id uuid,
  original_name text not null,
  storage_path text not null unique,
  mime_type text not null,
  byte_size bigint not null check (byte_size >= 0),
  category text not null default 'general' check (category in ('company','worker','correspondence','legal','personal','general')),
  uploaded_at timestamptz not null default now(),
  unique (id, owner_id),
  foreign key (company_id, owner_id) references public.companies(id, owner_id) on delete set null (company_id),
  foreign key (worker_id, owner_id) references public.workers(id, owner_id) on delete set null (worker_id),
  foreign key (correspondence_id, owner_id) references public.correspondence(id, owner_id) on delete set null (correspondence_id)
);
create index if not exists documents_owner_uploaded_idx on public.documents(owner_id, uploaded_at desc);

create table if not exists public.message_campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid,
  title text not null,
  channel text not null default 'whatsapp' check (channel in ('whatsapp','email')),
  message_body text not null,
  template_name text,
  status text not null default 'draft' check (status in ('draft','pending_approval','approved','sending','completed','cancelled','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  foreign key (company_id, owner_id) references public.companies(id, owner_id) on delete set null (company_id)
);

create table if not exists public.message_recipients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  campaign_id uuid not null,
  worker_id uuid,
  phone text not null,
  consent_verified boolean not null default false,
  delivery_status text not null default 'queued' check (delivery_status in ('queued','sent','delivered','read','failed','skipped')),
  provider_message_id text,
  error_message text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (campaign_id, owner_id) references public.message_campaigns(id, owner_id) on delete cascade,
  foreign key (worker_id, owner_id) references public.workers(id, owner_id) on delete set null (worker_id)
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['companies','workers','correspondence','diary_notes','message_campaigns'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

alter table public.companies enable row level security;
alter table public.workers enable row level security;
alter table public.correspondence enable row level security;
alter table public.diary_notes enable row level security;
alter table public.documents enable row level security;
alter table public.message_campaigns enable row level security;
alter table public.message_recipients enable row level security;

do $$
declare t text;
begin
  foreach t in array array['companies','workers','correspondence','diary_notes','documents','message_campaigns','message_recipients'] loop
    execute format('drop policy if exists owner_access on public.%I', t);
    execute format('create policy owner_access on public.%I for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))', t);
  end loop;
end $$;

insert into storage.buckets (id, name, public, file_size_limit)
values ('ledger-private-files', 'ledger-private-files', false, 10485760)
on conflict (id) do nothing;

drop policy if exists ledger_private_objects_select on storage.objects;
create policy ledger_private_objects_select on storage.objects
for select to authenticated
using (bucket_id = 'ledger-private-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists ledger_private_objects_insert on storage.objects;
create policy ledger_private_objects_insert on storage.objects
for insert to authenticated
with check (bucket_id = 'ledger-private-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists ledger_private_objects_update on storage.objects;
create policy ledger_private_objects_update on storage.objects
for update to authenticated
using (bucket_id = 'ledger-private-files' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'ledger-private-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists ledger_private_objects_delete on storage.objects;
create policy ledger_private_objects_delete on storage.objects
for delete to authenticated
using (bucket_id = 'ledger-private-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
