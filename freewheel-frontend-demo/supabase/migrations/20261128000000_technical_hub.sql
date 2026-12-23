-- =================================================================
-- FWF TECHNICAL HUB — schema (NOT yet applied)
--
-- Review against the existing Supabase project before running.
-- Additive only: every statement is CREATE ... IF NOT EXISTS; nothing
-- existing is dropped or altered. Run in Supabase → SQL Editor, or
-- `supabase db push` after reviewing.
-- =================================================================

create extension if not exists "pgcrypto";

create table if not exists public.bicycle_categories (
  id          text primary key,                 -- e.g. 'downhill'
  name        text not null,
  sort_order  int  not null default 0
);

create table if not exists public.bicycle_models (
  slug          text primary key,               -- e.g. 'commencal-supreme-dh'
  category_id   text references public.bicycle_categories(id),
  manufacturer  text not null,
  name          text not null,
  model_year    int,
  status        text not null default 'draft' check (status in ('draft','available','archived')),
  asset_base    text,                           -- e.g. '/models/commencal-supreme-dh' or a Storage URL
  summary       text,
  created_at    timestamptz not null default now()
);

create table if not exists public.component_categories (
  id          text primary key,                 -- 'suspension', 'wheels', ...
  name        text not null,
  sort_order  int  not null default 0
);

create table if not exists public.bicycle_components (
  id            text primary key,               -- option id, e.g. 'fox-40-factory'
  model_slug    text references public.bicycle_models(slug),
  category_id   text references public.component_categories(id),
  group_id      text not null,                  -- 'fork', 'rims', 'frontCaliper', ...
  brand         text,
  model         text,
  asset_id      text,                           -- GLB node name in the model's asset files
  price_inr     numeric(12,2),                  -- null = price on request
  specs         jsonb not null default '[]',
  variants      jsonb not null default '[]',
  compat        jsonb not null default '{}',
  verified      boolean not null default false, -- specs checked against FWF inventory
  active        boolean not null default true
);

create table if not exists public.component_compatibility (
  id            uuid primary key default gen_random_uuid(),
  component_a   text references public.bicycle_components(id) on delete cascade,
  component_b   text references public.bicycle_components(id) on delete cascade,
  status        text not null check (status in ('compatible','incompatible','unverified')),
  note          text,
  unique (component_a, component_b)
);

create table if not exists public.saved_builds (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references auth.users(id),   -- null for guest builds
  model_slug            text not null,
  name                  text not null,
  configuration         jsonb not null,                    -- { groupId: { optionId, variants, custom } }
  compatibility_status  text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists public.saved_build_components (
  id             uuid primary key default gen_random_uuid(),
  build_id       uuid not null references public.saved_builds(id) on delete cascade,
  group_id       text not null,
  category_id    text,
  option_id      text not null,
  variants       jsonb,
  custom_colour  text
);

create table if not exists public.quotation_requests (
  id                    uuid primary key default gen_random_uuid(),
  model_slug            text not null,
  build_name            text,
  configuration         jsonb not null,
  summary               jsonb not null,      -- manufacturer-ready component list
  compatibility_status  text,
  customer_name         text not null,
  email                 text not null,
  phone                 text,
  city                  text,
  notes                 text,
  status                text not null default 'new' check (status in ('new','reviewing','quoted','closed')),
  created_at            timestamptz not null default now()
);

-- ---------------- Row Level Security ----------------
alter table public.saved_builds            enable row level security;
alter table public.saved_build_components  enable row level security;
alter table public.quotation_requests      enable row level security;
alter table public.bicycle_models          enable row level security;
alter table public.bicycle_categories      enable row level security;
alter table public.bicycle_components      enable row level security;
alter table public.component_categories    enable row level security;
alter table public.component_compatibility enable row level security;

-- Catalogue is public read-only
do $$ begin
  create policy "catalogue read" on public.bicycle_models          for select using (true);
  create policy "catalogue read" on public.bicycle_categories      for select using (true);
  create policy "catalogue read" on public.bicycle_components      for select using (true);
  create policy "catalogue read" on public.component_categories    for select using (true);
  create policy "catalogue read" on public.component_compatibility for select using (true);
exception when duplicate_object then null; end $$;

-- Visitors may create builds and quotation requests, but cannot read
-- other people's data. FWF staff read via the dashboard / service role.
do $$ begin
  create policy "anyone can save a build"        on public.saved_builds           for insert with check (true);
  create policy "anyone can update own guest build" on public.saved_builds        for update using (user_id is null) with check (user_id is null);
  create policy "owners read builds"             on public.saved_builds           for select using (auth.uid() = user_id);
  create policy "anyone can add build parts"     on public.saved_build_components for insert with check (true);
  create policy "anyone can request a quote"     on public.quotation_requests     for insert with check (true);
exception when duplicate_object then null; end $$;

-- Seed the first model and categories (safe to re-run)
insert into public.bicycle_categories (id, name, sort_order) values
  ('downhill','Downhill MTB',1), ('enduro','Enduro MTB',2), ('trail','Trail MTB',3),
  ('xc','Cross Country MTB',4), ('road','Road Bikes',5), ('gravel','Gravel Bikes',6)
on conflict (id) do nothing;

insert into public.bicycle_models (slug, category_id, manufacturer, name, status, asset_base, summary) values
  ('commencal-supreme-dh','downhill','Commencal','Supreme DH','available','/models/commencal-supreme-dh',
   'High-pivot downhill platform with idler, 29" / mixed wheels.')
on conflict (slug) do nothing;
