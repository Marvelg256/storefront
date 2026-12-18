-- Phase 3 provisioning and invitation acceptance boundaries.
-- Auth invitation creation remains in trusted server code; these functions keep
-- the database-side provisioning and membership transitions transactional.

create or replace function public.provision_business(
  p_slug text,
  p_name text,
  p_industry text,
  p_admin_user_id uuid,
  p_admin_display_name text,
  p_admin_email text,
  p_whatsapp_number text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses;
  v_membership_status public.business_member_status;
begin
  if not public.is_platform_owner() then
    raise exception 'only an active platform owner can provision a business';
  end if;

  if p_admin_user_id is null then
    raise exception 'an authenticated admin user is required';
  end if;

  insert into public.profiles (id, display_name)
  values (p_admin_user_id, nullif(trim(p_admin_display_name), ''))
  on conflict (id) do update
    set display_name = coalesce(public.profiles.display_name, excluded.display_name);

  insert into public.businesses (
    slug,
    name,
    industry,
    lifecycle_status,
    created_by
  )
  values (
    lower(trim(p_slug)),
    trim(p_name),
    nullif(trim(p_industry), ''),
    'setup',
    auth.uid()
  )
  returning * into v_business;

  update public.business_settings
  set whatsapp_number = nullif(trim(p_whatsapp_number), '')
  where business_id = v_business.id;

  insert into public.business_members (
    business_id,
    user_id,
    role,
    status,
    invited_by
  )
  values (
    v_business.id,
    p_admin_user_id,
    'admin',
    'invited',
    auth.uid()
  )
  on conflict (business_id, user_id) do update
    set role = 'admin',
        status = case
          when public.business_members.status in ('active', 'suspended')
            then public.business_members.status
          else 'invited'
        end,
        invited_by = auth.uid(),
        removed_at = null;

  select bm.status
  into v_membership_status
  from public.business_members bm
  where bm.business_id = v_business.id
    and bm.user_id = p_admin_user_id;

  insert into public.platform_events (
    actor_user_id,
    business_id,
    action,
    entity_type,
    entity_id,
    after_data,
    metadata
  )
  values (
    auth.uid(),
    v_business.id,
    'business_provisioned',
    'business',
    v_business.id,
    jsonb_build_object(
      'name', v_business.name,
      'slug', v_business.slug,
      'lifecycle_status', v_business.lifecycle_status,
      'content_version', v_business.content_version
    ),
    jsonb_build_object(
      'admin_email', lower(trim(p_admin_email)),
      'admin_user_id', p_admin_user_id,
      'membership_status', v_membership_status
    )
  );

  if v_membership_status = 'invited' then
    insert into public.notifications (
      recipient_user_id,
      business_id,
      type,
      title,
      message
    )
    values (
      p_admin_user_id,
      v_business.id,
      'info',
      'Business workspace invitation',
      'You have been invited to administer ' || v_business.name || '.'
    );
  end if;

  return jsonb_build_object(
    'business_id', v_business.id,
    'name', v_business.name,
    'slug', v_business.slug,
    'lifecycle_status', v_business.lifecycle_status,
    'membership_status', v_membership_status
  );
end;
$$;

create or replace function public.get_my_pending_business_invitations()
returns table (
  business_id uuid,
  business_name text,
  business_slug text,
  invited_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select b.id, b.name, b.slug, bm.created_at
  from public.business_members bm
  join public.businesses b on b.id = bm.business_id
  where bm.user_id = (select auth.uid())
    and bm.status = 'invited'
  order by bm.created_at asc;
$$;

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

  update public.business_members
  set status = 'active',
      accepted_at = coalesce(accepted_at, now()),
      removed_at = null
  where business_id = p_business_id
    and user_id = auth.uid()
    and status = 'invited';

  if not found then
    return jsonb_build_object('accepted', false, 'business_id', p_business_id);
  end if;

  select * into v_business
  from public.businesses
  where id = p_business_id;

  insert into public.platform_events (
    actor_user_id,
    business_id,
    action,
    entity_type,
    entity_id,
    metadata
  )
  values (
    auth.uid(),
    p_business_id,
    'business_invitation_accepted',
    'business_member',
    p_business_id,
    jsonb_build_object('user_id', auth.uid())
  );

  return jsonb_build_object(
    'accepted', true,
    'business_id', v_business.id,
    'slug', v_business.slug
  );
end;
$$;

revoke execute on function public.provision_business(text, text, text, uuid, text, text, text) from public;
revoke execute on function public.get_my_pending_business_invitations() from public;
revoke execute on function public.accept_business_membership(uuid) from public;
grant execute on function public.provision_business(text, text, text, uuid, text, text, text) to authenticated;
grant execute on function public.get_my_pending_business_invitations() to authenticated;
grant execute on function public.accept_business_membership(uuid) to authenticated;
