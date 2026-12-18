-- Complete the workflow marker coverage after lifecycle/publication fields were
-- tightened for Platform Owner direct-write protection.

create or replace function public.save_storefront_draft(
  p_business_id uuid,
  p_draft_content jsonb,
  p_onboarding_answers jsonb default null
)
returns public.storefront_content
language plpgsql
security definer
set search_path = public
as $$
declare
  v_template_key text := coalesce(nullif(trim(p_draft_content->>'templateKey'), ''), 'editorial');
  v_template_version integer := coalesce((p_draft_content->>'templateVersion')::integer, 1);
  v_content public.storefront_content%rowtype;
begin
  if not public.has_business_role(p_business_id, 'admin') then raise exception 'active business admin membership required'; end if;
  if jsonb_typeof(p_draft_content) <> 'object' then raise exception 'storefront content must be an object'; end if;
  if v_template_key not in ('editorial', 'catalog', 'fresh', 'service') or v_template_version <> 1 then raise exception 'unsupported storefront template or version'; end if;
  if p_onboarding_answers is not null and jsonb_typeof(p_onboarding_answers) <> 'object' then raise exception 'onboarding answers must be an object'; end if;
  update public.storefront_content
  set draft_content = p_draft_content, onboarding_answers = coalesce(p_onboarding_answers, onboarding_answers)
  where business_id = p_business_id
  returning * into v_content;
  if not found then raise exception 'storefront content is not initialized'; end if;
  perform set_config('storefront.workflow', 'true', true);
  update public.storefronts set template_key = v_template_key, template_version = v_template_version where business_id = p_business_id;
  return v_content;
end;
$$;

create or replace function public.request_business_changes(p_submission_id uuid, p_change_request text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_submission public.approval_submissions%rowtype; v_business public.businesses%rowtype; v_event_id uuid; v_request text := nullif(trim(p_change_request), '');
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  if v_request is null or length(v_request) > 4000 then raise exception 'a specific change request is required'; end if;
  select * into v_submission from public.approval_submissions where id = p_submission_id for update;
  if not found or v_submission.status <> 'pending' then raise exception 'approval submission is no longer pending'; end if;
  select * into v_business from public.businesses where id = v_submission.business_id for update;
  if v_business.lifecycle_status <> 'pending_approval' then raise exception 'business is not pending approval'; end if;
  update public.approval_submissions set status = 'changes_requested', reviewed_by = auth.uid(), reviewed_at = now(), change_request = v_request where id = v_submission.id;
  perform set_config('storefront.workflow', 'true', true);
  update public.businesses set lifecycle_status = 'setup' where id = v_business.id;
  update public.storefronts set publication_status = 'unpublished', unpublished_at = now(), published_content_version = null where business_id = v_business.id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata) values (auth.uid(), v_business.id, 'changes_requested', 'approval_submission', v_submission.id, jsonb_build_object('business_status', v_business.lifecycle_status), jsonb_build_object('business_status', 'setup', 'change_request', v_request), '{}') returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message) select bm.user_id, v_business.id, v_event_id, 'warning', 'Changes requested', v_request from public.business_members bm where bm.business_id = v_business.id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', v_business.id, 'change_request', v_request);
end;
$$;

create or replace function public.suspend_business(p_business_id uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_business public.businesses%rowtype; v_event_id uuid; v_reason text := nullif(trim(p_reason), '');
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  if v_reason is null then raise exception 'a suspension reason is required'; end if;
  select * into v_business from public.businesses where id = p_business_id for update;
  if not found or v_business.lifecycle_status <> 'approved' then raise exception 'only an approved business can be suspended'; end if;
  perform set_config('storefront.workflow', 'true', true);
  update public.businesses set lifecycle_status = 'suspended', suspended_at = now() where id = p_business_id;
  update public.storefronts set publication_status = 'unpublished', unpublished_at = now() where business_id = p_business_id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata) values (auth.uid(), p_business_id, 'suspended', 'business', p_business_id, jsonb_build_object('business_status', 'approved', 'publication_status', 'live'), jsonb_build_object('business_status', 'suspended', 'publication_status', 'unpublished'), jsonb_build_object('reason', v_reason)) returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message) select bm.user_id, p_business_id, v_event_id, 'alert', 'Storefront suspended', v_reason from public.business_members bm where bm.business_id = p_business_id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', p_business_id);
end;
$$;

create or replace function public.reactivate_business(p_business_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_business public.businesses%rowtype; v_storefront public.storefronts%rowtype; v_event_id uuid; v_status public.business_lifecycle_status;
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  select * into v_business from public.businesses where id = p_business_id for update;
  select * into v_storefront from public.storefronts where business_id = p_business_id for update;
  if not found or v_business.lifecycle_status <> 'suspended' then raise exception 'business is not suspended'; end if;
  perform set_config('storefront.workflow', 'true', true);
  if v_storefront.published_content_version is not null and v_storefront.published_content_version = v_business.content_version then
    v_status := 'approved';
    update public.businesses set lifecycle_status = 'approved', suspended_at = null where id = p_business_id;
    update public.storefronts set publication_status = 'live', published_at = coalesce(published_at, now()), unpublished_at = null where business_id = p_business_id;
  else
    v_status := 'setup';
    update public.businesses set lifecycle_status = 'setup', suspended_at = null where id = p_business_id;
    update public.storefronts set publication_status = 'unpublished', unpublished_at = now() where business_id = p_business_id;
  end if;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata) values (auth.uid(), p_business_id, 'reactivated', 'business', p_business_id, jsonb_build_object('business_status', 'suspended'), jsonb_build_object('business_status', v_status, 'publication_status', case when v_status = 'approved' then 'live' else 'unpublished' end), '{}') returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message) select bm.user_id, p_business_id, v_event_id, 'info', 'Business reactivated', case when v_status = 'approved' then 'Your storefront is live again.' else 'Your business needs a new approval submission before it can go live.' end from public.business_members bm where bm.business_id = p_business_id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', p_business_id, 'lifecycle_status', v_status);
end;
$$;
