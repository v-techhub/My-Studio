-- MYStudio Step 7: Secure Private Client Invitation RPCs
-- Uses SHA-256 token hashing, row-level locking, 7-day expiry, single-use enforcement,
-- and strict email matching against the authenticated user's JWT email — zero service_role keys required.

create extension if not exists pgcrypto with schema extensions;

-- 1. Safe invitation preview (callable by anon & authenticated users holding the raw token)
create or replace function public.get_invitation_preview(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text;
  v_hash text;
  v_inv record;
begin
  v_token := trim(coalesce(p_token, ''));
  if char_length(v_token) < 16 then
    return jsonb_build_object('status', 'not_found');
  end if;

  v_hash := encode(extensions.digest(convert_to(v_token, 'UTF8'), 'sha256'), 'hex');

  select
    i.id,
    i.project_id,
    i.email,
    i.expires_at,
    i.accepted_at,
    i.revoked_at,
    p.name as project_name,
    w.name as workspace_name,
    coalesce(nullif(trim(inviter.full_name), ''), inviter.email, 'Studio Owner') as inviter_name
  into v_inv
  from public.invitations i
  join public.projects p on p.id = i.project_id
  join public.workspaces w on w.id = p.workspace_id
  left join public.profiles inviter on inviter.id = i.invited_by
  where i.token_hash = v_hash
  limit 1;

  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  if v_inv.revoked_at is not null then
    return jsonb_build_object(
      'status', 'revoked',
      'project_name', v_inv.project_name,
      'workspace_name', v_inv.workspace_name
    );
  end if;

  if v_inv.accepted_at is not null then
    return jsonb_build_object(
      'status', 'accepted',
      'project_id', v_inv.project_id,
      'project_name', v_inv.project_name,
      'workspace_name', v_inv.workspace_name,
      'invited_email', v_inv.email
    );
  end if;

  if v_inv.expires_at <= now() then
    return jsonb_build_object(
      'status', 'expired',
      'project_name', v_inv.project_name,
      'workspace_name', v_inv.workspace_name,
      'invited_email', v_inv.email
    );
  end if;

  return jsonb_build_object(
    'status', 'valid',
    'project_id', v_inv.project_id,
    'project_name', v_inv.project_name,
    'workspace_name', v_inv.workspace_name,
    'inviter_name', v_inv.inviter_name,
    'invited_email', v_inv.email,
    'expires_at', v_inv.expires_at
  );
end;
$$;

revoke all on function public.get_invitation_preview(text) from public;
grant execute on function public.get_invitation_preview(text) to anon, authenticated;

-- 2. Atomic, email-verified invitation acceptance (authenticated users only)
create or replace function public.accept_invitation(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_user_email text;
  v_token text;
  v_hash text;
  v_inv record;
  v_onboarded_at timestamptz;
  v_empty_workspace_id uuid;
begin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    return jsonb_build_object(
      'ok', false,
      'code', 'unauthenticated',
      'message', 'Please sign in to accept this invitation.'
    );
  end if;

  v_user_email := lower(trim(coalesce((select auth.jwt() ->> 'email'), '')));
  if v_user_email = '' then
    select lower(trim(email)) into v_user_email
    from public.profiles
    where id = v_user_id;
  end if;

  v_token := trim(coalesce(p_token, ''));
  if char_length(v_token) < 16 then
    return jsonb_build_object(
      'ok', false,
      'code', 'not_found',
      'message', 'This invitation link is invalid.'
    );
  end if;

  v_hash := encode(extensions.digest(convert_to(v_token, 'UTF8'), 'sha256'), 'hex');

  -- Lock the invitation row to prevent race conditions on concurrent accepts
  select *
  into v_inv
  from public.invitations
  where token_hash = v_hash
  for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'code', 'not_found',
      'message', 'This invitation link is invalid or no longer exists.'
    );
  end if;

  if v_inv.revoked_at is not null then
    return jsonb_build_object(
      'ok', false,
      'code', 'revoked',
      'message', 'This invitation has been revoked by the project owner.'
    );
  end if;

  if v_inv.accepted_at is not null then
    -- If the user is already a member of the project, let them straight in
    if exists (
      select 1
      from public.project_members
      where project_id = v_inv.project_id
        and user_id = v_user_id
    ) then
      return jsonb_build_object(
        'ok', true,
        'project_id', v_inv.project_id
      );
    end if;

    return jsonb_build_object(
      'ok', false,
      'code', 'already_accepted',
      'message', 'This invitation link has already been used.'
    );
  end if;

  if v_inv.expires_at <= now() then
    return jsonb_build_object(
      'ok', false,
      'code', 'expired',
      'message', 'This invitation link has expired. Ask the studio owner for a fresh link.'
    );
  end if;

  if lower(trim(v_inv.email)) <> v_user_email then
    return jsonb_build_object(
      'ok', false,
      'code', 'email_mismatch',
      'message', 'This invitation was sent to ' || v_inv.email || '. Please sign in with that email address.'
    );
  end if;

  -- Grant client membership (fires on_project_member_joined activity trigger)
  insert into public.project_members (project_id, user_id, role)
  values (v_inv.project_id, v_user_id, 'client')
  on conflict (project_id, user_id) do nothing;

  -- Mark invitation as accepted (single-use)
  update public.invitations
  set accepted_at = now()
  where id = v_inv.id;

  -- If this user signed up fresh just to accept a client invite and never ran
  -- freelancer onboarding, clean up their empty auto-bootstrapped workspace
  -- so they receive the streamlined Client-Only Portal shell.
  select onboarding_completed_at
  into v_onboarded_at
  from public.profiles
  where id = v_user_id;

  if v_onboarded_at is null then
    select w.id
    into v_empty_workspace_id
    from public.workspaces w
    where w.created_by = v_user_id
      and not exists (select 1 from public.projects p where p.workspace_id = w.id)
      and not exists (select 1 from public.clients c where c.workspace_id = w.id)
    limit 1;

    if v_empty_workspace_id is not null then
      delete from public.workspaces where id = v_empty_workspace_id;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'project_id', v_inv.project_id
  );
end;
$$;

revoke all on function public.accept_invitation(text) from public, anon;
grant execute on function public.accept_invitation(text) to authenticated;

-- 3. Allow project/workspace creators to read their own newly inserted row
-- during INSERT ... RETURNING (before AFTER INSERT triggers add project_members)
drop policy if exists "projects_select_member" on public.projects;
create policy "projects_select_member"
  on public.projects for select
  to authenticated
  using (
    (select private.is_project_member(id))
    or created_by = (select auth.uid())
  );

drop policy if exists "workspaces_select_member" on public.workspaces;
create policy "workspaces_select_member"
  on public.workspaces for select
  to authenticated
  using (
    (select private.is_workspace_member(id))
    or created_by = (select auth.uid())
  );
