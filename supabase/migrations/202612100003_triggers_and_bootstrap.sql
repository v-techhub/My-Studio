-- MYStudio Triggers & User Bootstrap
-- Auto-creates profile & default freelancer workspace on signup, auto-adds
-- project creator to project_members, enforces task integrity, and writes activity logs.

-- 1. Automatic updated_at maintenance
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger set_workspaces_updated_at
  before update on public.workspaces
  for each row execute function private.set_updated_at();

create trigger set_clients_updated_at
  before update on public.clients
  for each row execute function private.set_updated_at();

create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function private.set_updated_at();

create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function private.set_updated_at();

-- 2. User Bootstrap on auth.users insert
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_full_name text;
  v_workspace_id uuid;
  v_workspace_name text;
  v_is_invite_only boolean;
begin
  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'User'), '@', 1)
  );

  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), v_full_name)
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;

  -- Clients joining exclusively via an invite link can be flagged in app_metadata
  v_is_invite_only := coalesce((new.raw_app_meta_data ->> 'invite_only')::boolean, false);

  if not v_is_invite_only then
    v_workspace_name := v_full_name || '''s Studio';

    insert into public.workspaces (name, created_by)
    values (v_workspace_name, new.id)
    returning id into v_workspace_id;

    insert into public.workspace_members (workspace_id, user_id, role)
    values (v_workspace_id, new.id, 'owner');
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- 3. Auto-add project creator as project_members (role = 'owner') + log creation
create or replace function private.handle_new_project()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.project_members (project_id, user_id, role)
  values (new.id, new.created_by, 'owner')
  on conflict (project_id, user_id) do nothing;

  insert into public.activity_logs (project_id, actor_id, type, payload)
  values (
    new.id,
    new.created_by,
    'project_created',
    jsonb_build_object('project_name', new.name)
  );

  return new;
end;
$$;

create trigger on_project_created
  after insert on public.projects
  for each row execute function private.handle_new_project();

-- 4. Guard project_members updates so non-owners cannot change their role
create or replace function private.guard_project_member_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     or new.project_id is distinct from old.project_id
     or new.user_id is distinct from old.user_id then
    raise exception 'Only last_read_at may be updated on project_members';
  end if;
  return new;
end;
$$;

create trigger guard_project_member_update_trigger
  before update on public.project_members
  for each row execute function private.guard_project_member_update();

-- 5. Validate task assignee & restrict client updates to status only
create or replace function private.validate_task_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_owner boolean;
begin
  -- Assignee must belong to the same project
  if new.assignee_id is not null then
    if not exists (
      select 1
      from public.project_members
      where project_id = new.project_id
        and user_id = new.assignee_id
    ) then
      raise exception 'Task assignee must be a member of the project';
    end if;
  end if;

  -- On update, clients may only modify status (and updated_at)
  if tg_op = 'UPDATE' then
    v_is_owner := exists (
      select 1
      from public.project_members
      where project_id = new.project_id
        and user_id = (select auth.uid())
        and role = 'owner'
    );

    if not v_is_owner and (select auth.uid()) is not null then
      if new.title is distinct from old.title
         or new.description is distinct from old.description
         or new.priority is distinct from old.priority
         or new.assignee_id is distinct from old.assignee_id
         or new.due_date is distinct from old.due_date
         or new.position is distinct from old.position
         or new.project_id is distinct from old.project_id then
        raise exception 'Clients may only update task status';
      end if;
    end if;
  end if;

  return new;
end;
$$;

create trigger validate_task_mutation_trigger
  before insert or update on public.tasks
  for each row execute function private.validate_task_mutation();

-- 6. Activity Logging Triggers (projects status, members joined, tasks, files)
create or replace function private.log_project_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    insert into public.activity_logs (project_id, actor_id, type, payload)
    values (
      new.id,
      (select auth.uid()),
      'project_status_changed',
      jsonb_build_object('from', old.status, 'to', new.status)
    );
  end if;
  return new;
end;
$$;

create trigger on_project_status_changed
  after update on public.projects
  for each row execute function private.log_project_status_change();

create or replace function private.log_member_joined()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role = 'client' then
    insert into public.activity_logs (project_id, actor_id, type, payload)
    values (
      new.project_id,
      new.user_id,
      'member_joined',
      jsonb_build_object('role', new.role)
    );
  end if;
  return new;
end;
$$;

create trigger on_project_member_joined
  after insert on public.project_members
  for each row execute function private.log_member_joined();

create or replace function private.log_task_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activity_logs (project_id, actor_id, type, payload)
    values (
      new.project_id,
      coalesce((select auth.uid()), new.created_by),
      'task_created',
      jsonb_build_object('task_id', new.id, 'title', new.title)
    );
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.activity_logs (project_id, actor_id, type, payload)
    values (
      new.project_id,
      (select auth.uid()),
      'task_status_changed',
      jsonb_build_object(
        'task_id', new.id,
        'title', new.title,
        'from', old.status,
        'to', new.status
      )
    );
  end if;
  return new;
end;
$$;

create trigger on_task_activity
  after insert or update on public.tasks
  for each row execute function private.log_task_activity();

create or replace function private.log_file_uploaded()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.activity_logs (project_id, actor_id, type, payload)
  values (
    new.project_id,
    coalesce((select auth.uid()), new.uploaded_by),
    'file_uploaded',
    jsonb_build_object('file_id', new.id, 'name', new.name, 'size_bytes', new.size_bytes)
  );
  return new;
end;
$$;

create trigger on_file_uploaded
  after insert on public.files
  for each row execute function private.log_file_uploaded();
