-- MYStudio Private Storage Bucket & Realtime Publication
-- Files live at path: {project_id}/{file_id}/{original_name} inside the private
-- "project-files" bucket. Only verified project members can access objects.

-- 1. Create private bucket (25 MB per-file cap to stay well inside free tier)
insert into storage.buckets (id, name, public, file_size_limit)
values ('project-files', 'project-files', false, 26214400)
on conflict (id) do update
  set public = false,
      file_size_limit = 26214400;

-- Helper to safely parse the leading project_id segment of a storage object name
create or replace function private.storage_project_id(p_object_name text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_first text;
begin
  v_first := (storage.foldername(p_object_name))[1];
  if v_first ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return v_first::uuid;
  end if;
  return null;
end;
$$;

revoke all on function private.storage_project_id(text) from public, anon;
grant execute on function private.storage_project_id(text) to authenticated;

-- 2. Storage RLS Policies (SELECT, INSERT, UPDATE, DELETE)
create policy "project_files_select_member"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-files'
    and (select private.is_project_member(private.storage_project_id(name)))
  );

create policy "project_files_insert_member"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-files'
    and (select private.is_project_member(private.storage_project_id(name)))
  );

create policy "project_files_update_member"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'project-files'
    and (select private.is_project_member(private.storage_project_id(name)))
  )
  with check (
    bucket_id = 'project-files'
    and (select private.is_project_member(private.storage_project_id(name)))
  );

create policy "project_files_delete_owner_or_uploader"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-files'
    and (
      (select private.is_project_owner(private.storage_project_id(name)))
      or owner = (select auth.uid())
    )
  );

-- 3. Enable Realtime on public.messages (RLS enforced per subscriber)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
