-- MYStudio Initial Schema
-- Core entities: profiles, workspaces, workspace_members, clients, projects,
-- project_members, invitations, messages, tasks, files, activity_logs.

-- Non-exposed schema for internal RLS helpers & trigger functions
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- Enums
create type public.workspace_role as enum ('owner');
create type public.project_status as enum ('active', 'on_hold', 'completed', 'archived');
create type public.project_member_role as enum ('owner', 'client');
create type public.task_status as enum ('todo', 'in_progress', 'in_review', 'done');
create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');
create type public.activity_type as enum (
  'project_created',
  'project_status_changed',
  'member_joined',
  'task_created',
  'task_status_changed',
  'file_uploaded'
);

-- 1. Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Workspaces (owned by freelancer; foundation for future team expansion)
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Workspace Members (freelancer-side only; clients are never workspace members)
create table public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.workspace_role not null default 'owner',
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

-- 4. Clients (freelancer CRM records; separate from authenticated users)
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  company text,
  email text,
  phone text,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  name text not null check (char_length(trim(name)) > 0),
  description text,
  status public.project_status not null default 'active',
  due_date date,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Project Members (single source of project-level authorization)
create table public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.project_member_role not null,
  last_read_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  unique (project_id, user_id)
);

-- 7. Invitations (expiring, single-use, email-bound hashed tokens)
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  email text not null check (char_length(trim(email)) > 3),
  token_hash text not null unique,
  invited_by uuid not null references public.profiles (id) on delete restrict,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- 8. Messages (project-scoped real-time conversation)
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete restrict,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

-- 9. Tasks
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text,
  status public.task_status not null default 'todo',
  priority public.task_priority not null default 'medium',
  assignee_id uuid references public.profiles (id) on delete set null,
  due_date date,
  position integer not null default 0,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Files (metadata for private Supabase Storage objects)
create table public.files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  storage_path text not null unique,
  name text not null check (char_length(trim(name)) > 0),
  mime_type text not null default 'application/octet-stream',
  size_bytes bigint not null check (size_bytes >= 0),
  uploaded_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now()
);

-- 11. Activity Logs (immutable; written exclusively by database triggers)
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type public.activity_type not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Explicit indexes on all foreign keys & hot query paths
create index workspaces_created_by_idx on public.workspaces (created_by);
create index workspace_members_workspace_id_idx on public.workspace_members (workspace_id);
create index workspace_members_user_id_idx on public.workspace_members (user_id);

create index clients_workspace_id_idx on public.clients (workspace_id);

create index projects_workspace_id_idx on public.projects (workspace_id);
create index projects_client_id_idx on public.projects (client_id);
create index projects_created_by_idx on public.projects (created_by);
create index projects_workspace_status_idx on public.projects (workspace_id, status);

create index project_members_project_id_idx on public.project_members (project_id);
create index project_members_user_id_idx on public.project_members (user_id);

create index invitations_project_id_idx on public.invitations (project_id);
create index invitations_invited_by_idx on public.invitations (invited_by);
create index invitations_email_idx on public.invitations (lower(email));

create index messages_project_created_idx on public.messages (project_id, created_at desc);
create index messages_sender_id_idx on public.messages (sender_id);

create index tasks_project_status_pos_idx on public.tasks (project_id, status, position);
create index tasks_assignee_id_idx on public.tasks (assignee_id);
create index tasks_created_by_idx on public.tasks (created_by);

create index files_project_created_idx on public.files (project_id, created_at desc);
create index files_uploaded_by_idx on public.files (uploaded_by);

create index activity_logs_project_created_idx on public.activity_logs (project_id, created_at desc);
create index activity_logs_actor_id_idx on public.activity_logs (actor_id);
