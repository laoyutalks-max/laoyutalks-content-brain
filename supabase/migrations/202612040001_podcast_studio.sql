create extension if not exists pgcrypto;
create table if not exists public.workspaces (id uuid primary key default gen_random_uuid(), name text not null default 'LAOYUTALKS Creator Workspace', created_at timestamptz not null default now());
create table if not exists public.workspace_members (workspace_id uuid not null references public.workspaces(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, role text not null default 'owner' check (role in ('owner','editor','viewer')), created_at timestamptz not null default now(), primary key (workspace_id,user_id));
create index if not exists workspace_members_user_idx on public.workspace_members(user_id);
create table if not exists public.episodes (id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade, title text not null check (char_length(title) between 1 and 120), topic text not null default '', series text not null default 'AI × Manufacturing', language text not null default 'English + 中文', status text not null default 'Idea' check (status in ('Idea','Scripting','In production','Ready to publish','Published')), created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists episodes_workspace_created_idx on public.episodes(workspace_id,created_at desc);
create table if not exists public.episode_scripts (id uuid primary key default gen_random_uuid(), episode_id uuid not null unique references public.episodes(id) on delete cascade, body text not null, version integer not null default 1, updated_at timestamptz not null default now());
create table if not exists public.storyboard_scenes (id uuid primary key default gen_random_uuid(), episode_id uuid not null references public.episodes(id) on delete cascade, scene_order integer not null, title text not null, description text not null default '', visual_direction text not null default '', duration_seconds integer not null default 30 check (duration_seconds between 1 and 3600), created_at timestamptz not null default now(), unique (episode_id,scene_order));
create table if not exists public.generation_jobs (id uuid primary key default gen_random_uuid(), episode_id uuid not null references public.episodes(id) on delete cascade, job_type text not null check (job_type in ('script','voice','video','export')), status text not null default 'queued' check (status in ('queued','running','succeeded','failed','cancelled')), provider text, provider_job_id text, input jsonb not null default '{}'::jsonb, output jsonb not null default '{}'::jsonb, error_message text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.publishing_packages (id uuid primary key default gen_random_uuid(), episode_id uuid not null references public.episodes(id) on delete cascade, platform text not null check (platform in ('youtube','tiktok','podcast_feed')), title text not null default '', description text not null default '', metadata jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now(), unique (episode_id,platform));
create table if not exists public.audit_events (id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade, actor_id uuid references auth.users(id) on delete set null, event_type text not null, resource_type text, resource_id uuid, details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
create or replace function public.bootstrap_laoyu_workspace() returns trigger language plpgsql security definer set search_path = public as $$
declare new_workspace uuid;
begin
 insert into public.workspaces(name) values ('LAOYUTALKS Creator Workspace') returning id into new_workspace;
 insert into public.workspace_members(workspace_id,user_id,role) values (new_workspace,new.id,'owner');
 return new;
end; $$;
drop trigger if exists on_auth_user_created_laoyu_workspace on auth.users;
create trigger on_auth_user_created_laoyu_workspace after insert on auth.users for each row execute procedure public.bootstrap_laoyu_workspace();
create or replace function public.is_workspace_member(target_workspace uuid) returns boolean language sql stable security definer set search_path = public as $$
 select exists (select 1 from public.workspace_members m where m.workspace_id=target_workspace and m.user_id=auth.uid());
$$;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.episodes enable row level security;
alter table public.episode_scripts enable row level security;
alter table public.storyboard_scenes enable row level security;
alter table public.generation_jobs enable row level security;
alter table public.publishing_packages enable row level security;
alter table public.audit_events enable row level security;
create policy "members can view their workspaces" on public.workspaces for select to authenticated using (public.is_workspace_member(id));
create policy "members can view their memberships" on public.workspace_members for select to authenticated using (user_id=auth.uid());
create policy "members can view episodes" on public.episodes for select to authenticated using (public.is_workspace_member(workspace_id));
create policy "members can create episodes" on public.episodes for insert to authenticated with check (public.is_workspace_member(workspace_id));
create policy "members can update episodes" on public.episodes for update to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy "members can delete episodes" on public.episodes for delete to authenticated using (public.is_workspace_member(workspace_id));
create policy "members can read scripts" on public.episode_scripts for select to authenticated using (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id)));
create policy "members can write scripts" on public.episode_scripts for all to authenticated using (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id))) with check (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id)));
create policy "members can manage scenes" on public.storyboard_scenes for all to authenticated using (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id))) with check (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id)));
create policy "members can read jobs" on public.generation_jobs for select to authenticated using (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id)));
create policy "members can read packages" on public.publishing_packages for select to authenticated using (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id)));
create policy "members can manage packages" on public.publishing_packages for all to authenticated using (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id))) with check (exists(select 1 from public.episodes e where e.id=episode_id and public.is_workspace_member(e.workspace_id)));
create policy "members can read audit events" on public.audit_events for select to authenticated using (public.is_workspace_member(workspace_id));
create or replace function public.save_episode_script(p_episode_id uuid,p_body text) returns public.episode_scripts language plpgsql security invoker set search_path=public as $$
declare saved public.episode_scripts;
begin
 if length(trim(p_body))<1 or length(p_body)>100000 then raise exception 'Script must contain 1–100,000 characters'; end if;
 insert into public.episode_scripts(episode_id,body,version,updated_at) values(p_episode_id,p_body,1,now())
 on conflict(episode_id) do update set body=excluded.body,version=public.episode_scripts.version+1,updated_at=now() returning * into saved;
 return saved;
end; $$;
grant execute on function public.save_episode_script(uuid,text) to authenticated;