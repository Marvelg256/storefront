-- Allow a platform owner to recover an invite-based business by assigning
-- themselves as its business admin. The actor is always auth.uid(); callers
-- cannot nominate another user.

create or replace function public.protect_business_membership_mutations()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and current_setting('storefront.workflow', true) is distinct from 'true' then
    raise exception 'business membership changes must use a trusted workflow';
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists business_members_protect_mutations on public.business_members;
create trigger business_members_protect_mutations
  before insert or update or delete on public.business_members
  for each row execute function public.protect_business_membership_mutations();

-- Platform owners may inspect memberships, but membership mutations must go
-- through the authenticated workflow functions below.
drop policy if exists business_members_platform_owner_manage on public.business_members;

-- Keep the existing provisioning path compatible with the membership guard.
create or replace function public.provision_business(
  p_slug text,
  p_name text,
  p_industry text,
  p_admin_user_id uuid,
  p_admin_display_name text,
  p_admin_email text,
  p_whatsapp_number text default null,
  p_manage_self boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses;
  v_membership_status public.business_member_status;
  v_target_user uuid;
  v_self_managed boolean := coalesce(p_manage_self, false);
begin
  if not public.is_platform_owner() then
    raise exception 'only an active platform owner can provision a business';
  end if;

  if v_self_managed then
    v_target_user := auth.uid();
  else
    if p_admin_user_id is null then
      raise exception 'an authenticated admin user is required';
    end if;
    v_target_user := p_admin_user_id;
  end if;

  insert into public.profiles (id, display_name)
  values (v_target_user, nullif(trim(case when v_self_managed then null else p_admin_display_name end), ''))
  on conflict (id) do update
    set display_name = coalesce(public.profiles.display_name, excluded.display_name);

  insert into public.businesses (slug, name, industry, lifecycle_status, created_by)
  values (lower(trim(p_slug)), trim(p_name), nullif(trim(p_industry), ''), 'setup', auth.uid())
  returning * into v_business;

  update public.business_settings
  set whatsapp_number = nullif(trim(p_whatsapp_number), '')
  where business_id = v_business.id;

  perform set_config('storefront.workflow', 'true', true);
  insert into public.business_members (business_id, user_id, role, status, invited_by, accepted_at)
  values (
    v_business.id,
    v_target_user,
    'admin',
    (case when v_self_managed then 'active' else 'invited' end)::public.business_member_status,
    auth.uid(),
    case when v_self_managed then now() else null end
  );

  select status into v_membership_status
  from public.business_members
  where business_id = v_business.id and user_id = v_target_user;

  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, after_data, metadata)
  values (
    auth.uid(), v_business.id, 'business_provisioned', 'business', v_business.id,
    jsonb_build_object('name', v_business.name, 'slug', v_business.slug, 'lifecycle_status', v_business.lifecycle_status, 'content_version', v_business.content_version),
    jsonb_build_object('admin_user_id', v_target_user, 'membership_status', v_membership_status, 'self_managed', v_self_managed)
  );

  if v_self_managed then
    insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), v_business.id, 'platform_owner_assigned_as_business_admin', 'business_member', v_business.id, jsonb_build_object('user_id', auth.uid(), 'role', 'admin', 'status', 'active'));
  else
    insert into public.notifications (recipient_user_id, business_id, type, title, message)
    values (v_target_user, v_business.id, 'info', 'Business workspace invitation', 'You have been invited to administer ' || v_business.name || '.');
  end if;

  return jsonb_build_object('business_id', v_business.id, 'name', v_business.name, 'slug', v_business.slug, 'lifecycle_status', v_business.lifecycle_status, 'membership_status', v_membership_status);
end;
$$;

-- Keep invitation acceptance compatible with the membership guard. The user
-- identity is still taken from auth.uid(), never from the request payload.
create or replace function public.accept_business_membership(p_business_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses;
begin
  if auth.uid() is null then
    raise exception 'authentication is required';
  end if;

  perform set_config('storefront.workflow', 'true', true);
  update public.business_members
  set status = 'active', accepted_at = coalesce(accepted_at, now()), removed_at = null
  where business_id = p_business_id and user_id = auth.uid() and status = 'invited';

  if not found then
    return jsonb_build_object('accepted', false, 'business_id', p_business_id);
  end if;

  select * into v_business from public.businesses where id = p_business_id;

  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), p_business_id, 'business_invitation_accepted', 'business_member', p_business_id, jsonb_build_object('user_id', auth.uid()));

  return jsonb_build_object('accepted', true, 'business_id', v_business.id, 'slug', v_business.slug);
end;
$$;

create or replace function public.assign_self_as_business_admin(p_business_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses%rowtype;
  v_existing public.business_members%rowtype;
  v_before_status public.business_member_status;
  v_event_id uuid;
begin
  if auth.uid() is null or not public.is_platform_owner() then
    raise exception 'only an active platform owner can self-assign as a business admin';
  end if;

  select * into v_business
  from public.businesses
  where id = p_business_id
  for update;

  if not found then
    raise exception 'business not found';
  end if;

  -- A platform owner may recover businesses they provisioned. This prevents
  -- one owner from silently taking over another owner's business workspace.
  if v_business.created_by <> auth.uid() then
    raise exception 'only the provisioning platform owner can self-assign this business';
  end if;

  if v_business.lifecycle_status not in ('draft', 'setup') then
    raise exception 'only businesses in draft or setup can be self-assigned';
  end if;

  select * into v_existing
  from public.business_members
  where business_id = p_business_id and user_id = auth.uid()
  for update;

  if found then
    if v_existing.role <> 'admin' then
      raise exception 'business membership role is not eligible for self-assignment';
    end if;
    if v_existing.status = 'active' then
      return jsonb_build_object('business_id', p_business_id, 'membership_status', 'active', 'already_active', true);
    end if;
    if v_existing.status not in ('invited') then
      raise exception 'existing business membership is not eligible for self-assignment';
    end if;
    v_before_status := v_existing.status;
  else
    v_before_status := null;
  end if;

  perform set_config('storefront.workflow', 'true', true);
  if v_existing.business_id is null then
    insert into public.business_members (business_id, user_id, role, status, invited_by, accepted_at)
    values (p_business_id, auth.uid(), 'admin', 'active', auth.uid(), now());
  else
    update public.business_members
    set status = 'active', accepted_at = coalesce(accepted_at, now()), removed_at = null
    where business_id = p_business_id and user_id = auth.uid();
  end if;

  insert into public.platform_events (
    actor_user_id, business_id, action, entity_type, entity_id,
    before_data, after_data, metadata
  )
  values (
    auth.uid(), p_business_id, 'platform_owner_assigned_as_business_admin', 'business_member', p_business_id,
    case when v_before_status is null then null else jsonb_build_object('status', v_before_status) end,
    jsonb_build_object('user_id', auth.uid(), 'role', 'admin', 'status', 'active'),
    jsonb_build_object('self_assignment', true)
  )
  returning id into v_event_id;

  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message)
  values (auth.uid(), p_business_id, v_event_id, 'info', 'Business workspace access granted', 'You can now manage ' || v_business.name || ' from the Business Admin workspace.');

  return jsonb_build_object('business_id', p_business_id, 'membership_status', 'active', 'already_active', false);
end;
$$;

revoke execute on function public.assign_self_as_business_admin(uuid) from public;
grant execute on function public.assign_self_as_business_admin(uuid) to authenticated;
