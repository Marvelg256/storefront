-- Allow the authenticated platform owner to explicitly become the admin of
-- the business being provisioned. Platform membership remains separate.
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
  v_invited_by uuid := auth.uid();
  v_self_managed boolean := coalesce(p_manage_self, false);
begin
  if not public.is_platform_owner() then raise exception 'only an active platform owner can provision a business'; end if;
  if v_self_managed then
    v_target_user := auth.uid();
  else
    if p_admin_user_id is null then raise exception 'an authenticated admin user is required'; end if;
    v_target_user := p_admin_user_id;
  end if;

  insert into public.profiles (id, display_name)
  values (v_target_user, nullif(trim(case when v_self_managed then null else p_admin_display_name end), ''))
  on conflict (id) do update set display_name = coalesce(public.profiles.display_name, excluded.display_name);

  insert into public.businesses (slug, name, industry, lifecycle_status, created_by)
  values (lower(trim(p_slug)), trim(p_name), nullif(trim(p_industry), ''), 'setup', auth.uid())
  returning * into v_business;

  update public.business_settings set whatsapp_number = nullif(trim(p_whatsapp_number), '') where business_id = v_business.id;

  insert into public.business_members (business_id, user_id, role, status, invited_by, accepted_at)
  values (v_business.id, v_target_user, 'admin', (case when v_self_managed then 'active' else 'invited' end)::public.business_member_status, v_invited_by, case when v_self_managed then now() else null end);
  select status into v_membership_status from public.business_members where business_id = v_business.id and user_id = v_target_user;

  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, after_data, metadata)
  values (auth.uid(), v_business.id, 'business_provisioned', 'business', v_business.id,
    jsonb_build_object('name', v_business.name, 'slug', v_business.slug, 'lifecycle_status', v_business.lifecycle_status, 'content_version', v_business.content_version),
    jsonb_build_object('admin_user_id', v_target_user, 'membership_status', v_membership_status, 'self_managed', v_self_managed));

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

revoke execute on function public.provision_business(text, text, text, uuid, text, text, text, boolean) from public;
grant execute on function public.provision_business(text, text, text, uuid, text, text, text, boolean) to authenticated;
