-- Phase 5 approval, publication, suspension, and version-safe editing workflow.

create or replace function public.prepare_business_content_change(p_business_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status public.business_lifecycle_status;
begin
  select lifecycle_status into v_status from public.businesses where id = p_business_id for update;
  if v_status in ('pending_approval', 'suspended') then
    raise exception 'business content is locked while it is %', v_status;
  end if;
  if v_status = 'approved' and auth.uid() is not null and not public.is_platform_owner() then
    update public.storefronts
    set publication_status = 'unpublished', unpublished_at = now(), published_content_version = null
    where business_id = p_business_id;
    update public.businesses
    set lifecycle_status = 'setup', approved_at = null, suspended_at = null
    where id = p_business_id;
  end if;
end;
$$;

create or replace function public.guard_business_content_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_platform_owner() and pg_trigger_depth() = 1 then
    perform public.prepare_business_content_change(coalesce(new.business_id, old.business_id));
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create or replace function public.guard_business_identity_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_platform_owner() and pg_trigger_depth() = 1
     and (new.name is distinct from old.name or new.industry is distinct from old.industry or new.slug is distinct from old.slug) then
    perform public.prepare_business_content_change(new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists businesses_guard_business_identity on public.businesses;
create trigger businesses_guard_business_identity
  before update on public.businesses
  for each row execute function public.guard_business_identity_change();

drop trigger if exists categories_guard_business_content on public.categories;
create trigger categories_guard_business_content
  before insert or update or delete on public.categories
  for each row execute function public.guard_business_content_change();
drop trigger if exists products_guard_business_content on public.products;
create trigger products_guard_business_content
  before insert or update or delete on public.products
  for each row execute function public.guard_business_content_change();
drop trigger if exists product_images_guard_business_content on public.product_images;
create trigger product_images_guard_business_content
  before insert or update or delete on public.product_images
  for each row execute function public.guard_business_content_change();
drop trigger if exists business_settings_guard_business_content on public.business_settings;
create trigger business_settings_guard_business_content
  before update on public.business_settings
  for each row execute function public.guard_business_content_change();

create or replace function public.approve_business_submission(p_submission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_submission public.approval_submissions%rowtype;
  v_business public.businesses%rowtype;
  v_event_id uuid;
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  select * into v_submission from public.approval_submissions where id = p_submission_id for update;
  if not found then raise exception 'approval submission not found'; end if;
  if v_submission.status <> 'pending' then raise exception 'approval submission is no longer pending'; end if;
  select * into v_business from public.businesses where id = v_submission.business_id for update;
  if v_business.lifecycle_status <> 'pending_approval' then raise exception 'business is not pending approval'; end if;
  if v_submission.content_version <> v_business.content_version then raise exception 'business content changed after submission; request a new submission'; end if;

  update public.approval_submissions
  set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), review_notes = null, change_request = null
  where id = v_submission.id;
  update public.businesses set lifecycle_status = 'approved', approved_at = now(), suspended_at = null where id = v_business.id;
  update public.storefronts set publication_status = 'live', published_content_version = v_submission.content_version, published_at = now(), unpublished_at = null where business_id = v_business.id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata)
  values (auth.uid(), v_business.id, 'approved', 'approval_submission', v_submission.id,
    jsonb_build_object('business_status', v_business.lifecycle_status, 'publication_status', 'unpublished'),
    jsonb_build_object('business_status', 'approved', 'publication_status', 'live', 'content_version', v_submission.content_version), '{}')
  returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message)
  select bm.user_id, v_business.id, v_event_id, 'success', 'Storefront approved', v_business.name || ' has been approved and is now live.'
  from public.business_members bm where bm.business_id = v_business.id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', v_business.id, 'content_version', v_submission.content_version);
end;
$$;

create or replace function public.request_business_changes(p_submission_id uuid, p_change_request text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_submission public.approval_submissions%rowtype;
  v_business public.businesses%rowtype;
  v_event_id uuid;
  v_request text := nullif(trim(p_change_request), '');
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  if v_request is null or length(v_request) > 4000 then raise exception 'a specific change request is required'; end if;
  select * into v_submission from public.approval_submissions where id = p_submission_id for update;
  if not found or v_submission.status <> 'pending' then raise exception 'approval submission is no longer pending'; end if;
  select * into v_business from public.businesses where id = v_submission.business_id for update;
  if v_business.lifecycle_status <> 'pending_approval' then raise exception 'business is not pending approval'; end if;
  update public.approval_submissions set status = 'changes_requested', reviewed_by = auth.uid(), reviewed_at = now(), change_request = v_request where id = v_submission.id;
  update public.businesses set lifecycle_status = 'setup' where id = v_business.id;
  update public.storefronts set publication_status = 'unpublished', unpublished_at = now(), published_content_version = null where business_id = v_business.id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata)
  values (auth.uid(), v_business.id, 'changes_requested', 'approval_submission', v_submission.id, jsonb_build_object('business_status', v_business.lifecycle_status), jsonb_build_object('business_status', 'setup', 'change_request', v_request), '{}') returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message)
  select bm.user_id, v_business.id, v_event_id, 'warning', 'Changes requested', v_request from public.business_members bm where bm.business_id = v_business.id and bm.role = 'admin' and bm.status = 'active';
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
  update public.businesses set lifecycle_status = 'suspended', suspended_at = now() where id = p_business_id;
  update public.storefronts set publication_status = 'unpublished', unpublished_at = now() where business_id = p_business_id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata) values (auth.uid(), p_business_id, 'suspended', 'business', p_business_id, jsonb_build_object('business_status', 'approved', 'publication_status', 'live'), jsonb_build_object('business_status', 'suspended', 'publication_status', 'unpublished'), jsonb_build_object('reason', v_reason)) returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message) select bm.user_id, p_business_id, v_event_id, 'alert', 'Storefront suspended', v_reason from public.business_members bm where bm.business_id = p_business_id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', p_business_id);
end; $$;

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
end; $$;

revoke execute on function public.approve_business_submission(uuid) from public;
revoke execute on function public.request_business_changes(uuid, text) from public;
revoke execute on function public.suspend_business(uuid, text) from public;
revoke execute on function public.reactivate_business(uuid) from public;
grant execute on function public.approve_business_submission(uuid) to authenticated;
grant execute on function public.request_business_changes(uuid, text) to authenticated;
grant execute on function public.suspend_business(uuid, text) to authenticated;
grant execute on function public.reactivate_business(uuid) to authenticated;
