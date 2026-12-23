-- =================================================================
-- FWF CUSTOMIZATION ENQUIRIES — schema (NOT yet applied)
--
-- Additive only. Review, then run in Supabase → SQL Editor.
-- Visitors can INSERT requests and upload photos, but can never read
-- other customers' data. FWF staff view them in the Supabase dashboard
-- (or via the service role in an admin tool).
-- =================================================================

create extension if not exists "pgcrypto";

create table if not exists public.customization_requests (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  customer_name          text not null check (char_length(customer_name) between 1 and 200),
  email                  text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone                  text not null check (char_length(phone) between 5 and 40),
  manufacturer           text not null check (char_length(manufacturer) <= 120),
  model                  text not null check (char_length(model) <= 160),
  model_year             text,
  current_specs          text check (char_length(current_specs) <= 5000),
  modification_areas     text[] not null default '{}',
  desired_modifications  text not null check (char_length(desired_modifications) between 1 and 5000),
  photo_paths            text[] not null default '{}',   -- paths in storage bucket customization-uploads
  source                 text,
  status                 text not null default 'new' check (status in ('new','in_review','quoted','closed'))
);

alter table public.customization_requests enable row level security;

do $$ begin
  create policy "visitors can submit customization requests"
    on public.customization_requests for insert to anon, authenticated with check (status = 'new');
exception when duplicate_object then null; end $$;

-- Private bucket for request photos (10 MB per file, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('customization-uploads', 'customization-uploads', false, 10485760,
        array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do nothing;

do $$ begin
  create policy "visitors can upload request photos"
    on storage.objects for insert to anon, authenticated
    with check (bucket_id = 'customization-uploads');
exception when duplicate_object then null; end $$;
