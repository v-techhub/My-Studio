-- MYStudio Row Level Security & Private Helper Functions
-- Every table in public has RLS enabled. Helper functions live in the non-exposed
-- private schema and check (select auth.uid()) internally to prevent RLS recursion.

-- Helper: Is the current user a member of the given workspace?
create or replace function private.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = p_workspace_id
      and user_id = (select auth.uid())
  );
$$;

-- Helper: Is the current user a member (owner or client) of the given project?
create or replace function private.is_project_member(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.project_members
    where project_id = p_project_id
      and user_id = (select auth.uid())
  );
$$;

-- Helper: Is the current user an owner of the given project?
create or replace function private.is_project_owner(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.project_members
    where project_id = p_project_id
      and user_id = (select auth.uid())
      and role = 'owner'
  );
$$;

-- Helper: Does the current user share at least one project with target_user_id?
create or replace function private.shares_project_with(p_target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.project_members pm1
    join public.project_members pm2 on pm1.project_id = pm2.project_id
    where pm1.user_id = (select auth.uid())
      and pm2.user_id = p_target_user_id
  );
$$;

revoke all on function private.is_workspace_member(uuid) from public, anon;
revoke all on function private.is_project_member(uuid) from public, anon;
revoke all on function private.is_project_owner(uuid) from public, anon;
revoke all on function private.shares_project_with(uuid) from public, anon;

grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.is_project_member(uuid) to authenticated;
grant execute on function private.is_project_owner(uuid) to authenticated;
grant execute on function private.shares_project_with(uuid) to authenticated;

-- Enable RLS on every public table
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.invitations enable row level security;
alter table public.messages enable row level security;
alter table public.tasks enable row level security;
alter table public.files enable row level security;
alter table public.activity_logs enable row level security;

-- 1. PROFILES
create policy "profiles_select_own_or_shared_project"
  on public.profiles for select
  to authenticated
  using (
    id = (select auth.uid())
    or (select private.shares_project_with(id))
  );

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- 2. WORKSPACES (freelancers only; never clients)
create policy "workspaces_select_member"
  on public.workspaces for select
  to authenticated
  using (
    (select private.is_workspace_member(id))
    or created_by = (select auth.uid())
  );

create policy "workspaces_insert_own"
  on public.workspaces for insert
  to authenticated
  with check (created_by = (select auth.uid()));

create policy "workspaces_update_member"
  on public.workspaces for update
  to authenticated
  using ((select private.is_workspace_member(id)))
  with check ((select private.is_workspace_member(id)));

-- 3. WORKSPACE MEMBERS
create policy "workspace_members_select_member"
  on public.workspace_members for select
  to authenticated
  using ((select private.is_workspace_member(workspace_id)));

-- 4. CLIENTS (workspace members only; never visible to clients)
create policy "clients_select_workspace_member"
  on public.clients for select
  to authenticated
  using ((select private.is_workspace_member(workspace_id)));

create policy "clients_insert_workspace_member"
  on public.clients for insert
  to authenticated
  with check ((select private.is_workspace_member(workspace_id)));

create policy "clients_update_workspace_member"
  on public.clients for update
  to authenticated
  using ((select private.is_workspace_member(workspace_id)))
  with check ((select private.is_workspace_member(workspace_id)));

create policy "clients_delete_workspace_member"
  on public.clients for delete
  to authenticated
  using ((select private.is_workspace_member(workspace_id)));

-- 5. PROJECTS
create policy "projects_select_member"
  on public.projects for select
  to authenticated
  using (
    (select private.is_project_member(id))
    or created_by = (select auth.uid())
  );

create policy "projects_insert_workspace_member"
  on public.projects for insert
  to authenticated
  with check (
    (select private.is_workspace_member(workspace_id))
    and created_by = (select auth.uid())
  );

create policy "projects_update_owner"
  on public.projects for update
  to authenticated
  using ((select private.is_project_owner(id)))
  with check ((select private.is_project_owner(id)));

create policy "projects_delete_owner"
  on public.projects for delete
  to authenticated
  using ((select private.is_project_owner(id)));

-- 6. PROJECT MEMBERS
create policy "project_members_select_member"
  on public.project_members for select
  to authenticated
  using ((select private.is_project_member(project_id)));

create policy "project_members_update_own_read_cursor"
  on public.project_members for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "project_members_delete_owner"
  on public.project_members for delete
  to authenticated
  using (
    (select private.is_project_owner(project_id))
    and role = 'client'
  );

-- 7. INVITATIONS (project owners only)
create policy "invitations_select_owner"
  on public.invitations for select
  to authenticated
  using ((select private.is_project_owner(project_id)));

create policy "invitations_insert_owner"
  on public.invitations for insert
  to authenticated
  with check (
    (select private.is_project_owner(project_id))
    and invited_by = (select auth.uid())
  );

create policy "invitations_update_owner"
  on public.invitations for update
  to authenticated
  using ((select private.is_project_owner(project_id)))
  with check ((select private.is_project_owner(project_id)));

create policy "invitations_delete_owner"
  on public.invitations for delete
  to authenticated
  using ((select private.is_project_owner(project_id)));

-- 8. MESSAGES (project members only)
create policy "messages_select_member"
  on public.messages for select
  to authenticated
  using ((select private.is_project_member(project_id)));

create policy "messages_insert_member"
  on public.messages for insert
  to authenticated
  with check (
    (select private.is_project_member(project_id))
    and sender_id = (select auth.uid())
  );

-- 9. TASKS (owners: full CRUD; clients: read all, update status on tasks assigned to them)
create policy "tasks_select_member"
  on public.tasks for select
  to authenticated
  using ((select private.is_project_member(project_id)));

create policy "tasks_insert_owner"
  on public.tasks for insert
  to authenticated
  with check (
    (select private.is_project_owner(project_id))
    and created_by = (select auth.uid())
  );

create policy "tasks_update_owner_or_assignee"
  on public.tasks for update
  to authenticated
  using (
    (select private.is_project_owner(project_id))
    or (
      (select private.is_project_member(project_id))
      and assignee_id = (select auth.uid())
    )
  )
  with check (
    (select private.is_project_owner(project_id))
    or (
      (select private.is_project_member(project_id))
      and assignee_id = (select auth.uid())
    )
  );

create policy "tasks_delete_owner"
  on public.tasks for delete
  to authenticated
  using ((select private.is_project_owner(project_id)));

-- 10. FILES (project members can view & upload; owner or uploader can delete)
create policy "files_select_member"
  on public.files for select
  to authenticated
  using ((select private.is_project_member(project_id)));

create policy "files_insert_member"
  on public.files for insert
  to authenticated
  with check (
    (select private.is_project_member(project_id))
    and uploaded_by = (select auth.uid())
  );

create policy "files_delete_owner_or_uploader"
  on public.files for delete
  to authenticated
  using (
    (select private.is_project_owner(project_id))
    or (
      (select private.is_project_member(project_id))
      and uploaded_by = (select auth.uid())
    )
  );

-- 11. ACTIVITY LOGS (read-only for project members; written only by triggers)
create policy "activity_logs_select_member"
  on public.activity_logs for select
  to authenticated
  using ((select private.is_project_member(project_id)));
