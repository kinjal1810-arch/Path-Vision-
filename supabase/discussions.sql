-- Run in Supabase SQL Editor (only needed if you already ran schema.sql before)
create table if not exists public.discussions(id bigint generated always as identity primary key,user_id uuid not null references auth.users on delete cascade,user_name text,title text not null check(char_length(title)>=3),body text not null check(char_length(body)>=10),created_at timestamptz default now());
alter table public.discussions enable row level security;
create policy "disc read" on discussions for select using(true);
create policy "disc insert" on discussions for insert to authenticated with check(auth.uid()=user_id);
create policy "disc delete" on discussions for delete to authenticated using(auth.uid()=user_id or is_admin());
