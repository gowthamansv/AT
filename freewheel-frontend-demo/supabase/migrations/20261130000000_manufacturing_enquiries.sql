-- =================================================================
-- FWF MANUFACTURING ENQUIRIES — schema (NOT yet applied)
--
-- Additive only. Review, then run in Supabase → SQL Editor.
-- Visitors can INSERT enquiries and upload reference files, but can
-- never read other customers' data. FWF staff view them in the dashboard.
-- =================================================================

create extension if not exists "pgcrypto";

create table if not exists public.manufacturing_enquiries (
  id                   uuid primary key default gen_random_uuid(),
  created_at           timestamptz not null default now(),
  full_name            text not null check (char_length(full_name) between 1 and 200),
  email                text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone                text not null check (char_length(phone) between 5 and 40),
  product_name         text not null check (char_length(product_name) between 1 and 200),
  material_preference  text,
  quantity             integer check (quantity is null or quantity > 0),
  project_description  text not null check (char_length(project_description) between 1 and 8000),
  attachment_paths     text[] not null default '{}',   -- paths in storage bucket manufacturing-uploads
  source               text,
  status               text not null default 'new' check (status in ('new','in_review','quoted','closed'))
);

alter table public.manufacturing_enquiries enable row level security;

do $$ begin
  create policy "visitors can submit manufacturing enquiries"
    on public.manufacturing_enquiries for insert to anon, authenticated with check (status = 'new');
exception when duplicate_object then null; end $$;

-- Private bucket for drawings, CAD files and images (20 MB per file)
insert into storage.buckets (id, name, public, file_size_limit)
values ('manufacturing-uploads', 'manufacturing-uploads', false, 20971520)
on conflict (id) do nothing;

do $$ begin
  create policy "visitors can upload manufacturing files"
    on storage.objects for insert to anon, authenticated
    with check (bucket_id = 'manufacturing-uploads');
exception when duplicate_object then null; end $$;
