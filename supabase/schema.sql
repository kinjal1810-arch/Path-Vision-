-- Run this whole file in Supabase: SQL Editor -> New query -> Run
create table public.profiles(id uuid primary key references auth.users on delete cascade,name text not null,role text not null default 'citizen' check(role in('citizen','admin')),created_at timestamptz default now());
create table public.reports(id bigint generated always as identity primary key,user_id uuid not null references auth.users,user_name text,category text not null,description text not null check(char_length(description)>=10),lat double precision not null,lng double precision not null,image_url text,status text not null default 'Submitted' check(status in('Submitted','Under Review','In Progress','Resolved')),created_at timestamptz default now());
create table public.initiative_joins(user_id uuid references auth.users on delete cascade,initiative text,primary key(user_id,initiative));
alter table public.profiles enable row level security;alter table public.reports enable row level security;alter table public.initiative_joins enable row level security;
create function public.is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name',new.email)); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create policy "profiles readable" on profiles for select using(true);
create policy "reports readable" on reports for select using(true);
create policy "own insert" on reports for insert to authenticated with check(auth.uid()=user_id and status='Submitted');
create policy "admin update" on reports for update to authenticated using(is_admin()) with check(is_admin());
create policy "own joins read" on initiative_joins for select to authenticated using(auth.uid()=user_id);
create policy "own joins add" on initiative_joins for insert to authenticated with check(auth.uid()=user_id);
create policy "own joins del" on initiative_joins for delete to authenticated using(auth.uid()=user_id);
create view public.leaderboard as select p.id,p.name,(coalesce((select sum(case r.status when 'Submitted' then 5 when 'Under Review' then 5 when 'In Progress' then 15 when 'Resolved' then 30 end) from reports r where r.user_id=p.id),0)+10*coalesce((select count(*) from initiative_joins j where j.user_id=p.id),0))::int as points from profiles p;
grant select on public.leaderboard to anon,authenticated;
insert into storage.buckets(id,name,public) values('report-photos','report-photos',true) on conflict do nothing;
create policy "photos upload" on storage.objects for insert to authenticated with check(bucket_id='report-photos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "photos read" on storage.objects for select using(bucket_id='report-photos');
-- Make yourself admin AFTER you sign up (replace the email):
-- update public.profiles set role='admin' where id=(select id from auth.users where email='you@example.com');

create table if not exists public.discussions(id bigint generated always as identity primary key,user_id uuid not null references auth.users on delete cascade,user_name text,title text not null check(char_length(title)>=3),body text not null check(char_length(body)>=10),created_at timestamptz default now());
alter table public.discussions enable row level security;
create policy "disc read" on discussions for select using(true);
create policy "disc insert" on discussions for insert to authenticated with check(auth.uid()=user_id);
create policy "disc delete" on discussions for delete to authenticated using(auth.uid()=user_id or is_admin());
