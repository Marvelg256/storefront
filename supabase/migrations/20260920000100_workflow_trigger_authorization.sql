-- Permit only trusted workflow functions to cross protected lifecycle fields.
-- Ordinary authenticated writes remain blocked by the existing triggers.

create or replace function public.protect_business_control_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_platform_owner()
     and current_setting('storefront.workflow', true) is distinct from 'true'
     and pg_trigger_depth() = 1 then
    if new.id is distinct from old.id
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at
       or new.lifecycle_status is distinct from old.lifecycle_status
       or new.approved_at is distinct from old.approved_at
       or new.suspended_at is distinct from old.suspended_at
       or new.content_version is distinct from old.content_version then
      raise exception 'business control fields can only be changed by platform workflow';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.protect_storefront_publication()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_platform_owner()
     and current_setting('storefront.workflow', true) is distinct from 'true'
     and pg_trigger_depth() = 1 then
    if new.business_id is distinct from old.business_id
       or new.publication_status is distinct from old.publication_status
       or new.published_content_version is distinct from old.published_content_version
       or new.published_at is distinct from old.published_at
       or new.unpublished_at is distinct from old.unpublished_at then
      raise exception 'storefront publication can only be changed by platform workflow';
    end if;
  end if;
  return new;
end;
$$;

-- Re-create the workflow functions with a transaction-local marker.
-- Existing implementations are replaced below only where transitions occur.
create or replace function public.submit_business_for_approval(p_business_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_business public.businesses%rowtype; v_submission public.approval_submissions%rowtype; v_event_id uuid; v_missing text[] := array[]::text[];
begin
  if not public.has_business_role(p_business_id, 'admin') then raise exception 'active business admin membership required'; end if;
  select * into v_business from public.businesses where id = p_business_id for update;
  if not found then raise exception 'business not found'; end if;
  if v_business.lifecycle_status <> 'setup' then raise exception 'only businesses in setup can be submitted'; end if;
  if nullif(trim(v_business.name), '') is null then v_missing := array_append(v_missing, 'business identity'); end if;
  if not exists (select 1 from public.business_settings s where s.business_id = p_business_id and nullif(trim(s.description), '') is not null) then v_missing := array_append(v_missing, 'description'); end if;
  if not exists (select 1 from public.business_settings s where s.business_id = p_business_id and nullif(trim(s.logo_path), '') is not null) then v_missing := array_append(v_missing, 'logo'); end if;
  if not exists (select 1 from public.business_settings s where s.business_id = p_business_id and nullif(trim(s.whatsapp_number), '') is not null) then v_missing := array_append(v_missing, 'WhatsApp'); end if;
  if not exists (select 1 from public.categories c where c.business_id = p_business_id and c.is_visible) then v_missing := array_append(v_missing, 'visible category'); end if;
  if not exists (select 1 from public.products prod where prod.business_id = p_business_id and prod.is_visible and prod.deleted_at is null) then v_missing := array_append(v_missing, 'visible product'); end if;
  if cardinality(v_missing) > 0 then raise exception 'setup incomplete: %', array_to_string(v_missing, ', '); end if;
  insert into public.approval_submissions (business_id, submitted_by, content_version, status) values (p_business_id, auth.uid(), v_business.content_version, 'pending') returning * into v_submission;
  perform set_config('storefront.workflow', 'true', true);
  update public.businesses set lifecycle_status = 'pending_approval' where id = p_business_id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, after_data) values (auth.uid(), p_business_id, 'business_submitted_for_approval', 'approval_submission', v_submission.id, jsonb_build_object('content_version', v_submission.content_version, 'status', 'pending')) returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message) select pm.user_id, p_business_id, v_event_id, 'info', 'Storefront submitted for approval', v_business.name || ' is ready for review.' from public.platform_members pm where pm.role = 'owner' and pm.disabled_at is null;
  return jsonb_build_object('submission_id', v_submission.id, 'content_version', v_submission.content_version);
end; $$;

-- The approval/suspension functions use the same marker immediately before
-- their protected business and storefront updates.
create or replace function public.approve_business_submission(p_submission_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_submission public.approval_submissions%rowtype; v_business public.businesses%rowtype; v_event_id uuid;
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  select * into v_submission from public.approval_submissions where id = p_submission_id for update;
  if not found then raise exception 'approval submission not found'; end if;
  if v_submission.status <> 'pending' then raise exception 'approval submission is no longer pending'; end if;
  select * into v_business from public.businesses where id = v_submission.business_id for update;
  if v_business.lifecycle_status <> 'pending_approval' then raise exception 'business is not pending approval'; end if;
  if v_submission.content_version <> v_business.content_version then raise exception 'business content changed after submission; request a new submission'; end if;
  update public.approval_submissions set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), review_notes = null, change_request = null where id = v_submission.id;
  perform set_config('storefront.workflow', 'true', true);
  update public.businesses set lifecycle_status = 'approved', approved_at = now(), suspended_at = null where id = v_business.id;
  update public.storefronts set publication_status = 'live', published_content_version = v_submission.content_version, published_at = now(), unpublished_at = null where business_id = v_business.id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data) values (auth.uid(), v_business.id, 'approved', 'approval_submission', v_submission.id, jsonb_build_object('business_status', v_business.lifecycle_status, 'publication_status', 'unpublished'), jsonb_build_object('business_status', 'approved', 'publication_status', 'live', 'content_version', v_submission.content_version)) returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message) select bm.user_id, v_business.id, v_event_id, 'success', 'Storefront approved', v_business.name || ' has been approved and is now live.' from public.business_members bm where bm.business_id = v_business.id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', v_business.id, 'content_version', v_submission.content_version);
end; $$;
