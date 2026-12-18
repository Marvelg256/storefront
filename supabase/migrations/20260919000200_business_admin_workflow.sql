-- Business Admin workflow extensions. These functions keep submission atomic and
-- preserve the existing RLS/lifecycle boundaries.

create or replace function public.bump_business_content_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.businesses
  set content_version = content_version + 1
  where id = coalesce(new.business_id, old.business_id);
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create or replace function public.bump_business_settings_content_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.businesses
  set content_version = content_version + 1
  where id = new.business_id;
  return new;
end;
$$;

create or replace function public.protect_business_control_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_platform_owner() and pg_trigger_depth() = 1 then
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

create or replace function public.bump_business_identity_content_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.name is distinct from old.name or new.industry is distinct from old.industry or new.slug is distinct from old.slug then
    update public.businesses set content_version = content_version + 1 where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists businesses_bump_identity_content_version on public.businesses;
create trigger businesses_bump_identity_content_version
  after update on public.businesses
  for each row execute function public.bump_business_identity_content_version();

drop trigger if exists categories_bump_content_version on public.categories;
create trigger categories_bump_content_version
  after insert or update or delete on public.categories
  for each row execute function public.bump_business_content_version();

drop trigger if exists products_bump_content_version on public.products;
create trigger products_bump_content_version
  after insert or update or delete on public.products
  for each row execute function public.bump_business_content_version();

drop trigger if exists product_images_bump_content_version on public.product_images;
create trigger product_images_bump_content_version
  after insert or update or delete on public.product_images
  for each row execute function public.bump_business_content_version();

drop trigger if exists business_settings_bump_content_version on public.business_settings;
create trigger business_settings_bump_content_version
  after update on public.business_settings
  for each row execute function public.bump_business_settings_content_version();

create or replace function public.submit_business_for_approval(p_business_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses%rowtype;
  v_submission public.approval_submissions%rowtype;
  v_event_id uuid;
  v_missing text[] := array[]::text[];
begin
  if not public.has_business_role(p_business_id, 'admin') then
    raise exception 'active business admin membership required';
  end if;

  select * into v_business from public.businesses where id = p_business_id for update;
  if not found then raise exception 'business not found'; end if;
  if v_business.lifecycle_status <> 'setup' then
    raise exception 'only businesses in setup can be submitted';
  end if;

  if nullif(trim(v_business.name), '') is null then v_missing := array_append(v_missing, 'business identity'); end if;
  if not exists (select 1 from public.business_settings s where s.business_id = p_business_id and nullif(trim(s.description), '') is not null) then v_missing := array_append(v_missing, 'description'); end if;
  if not exists (select 1 from public.business_settings s where s.business_id = p_business_id and nullif(trim(s.logo_path), '') is not null) then v_missing := array_append(v_missing, 'logo'); end if;
  if not exists (select 1 from public.business_settings s where s.business_id = p_business_id and nullif(trim(s.whatsapp_number), '') is not null) then v_missing := array_append(v_missing, 'WhatsApp'); end if;
  if not exists (select 1 from public.categories c where c.business_id = p_business_id and c.is_visible) then v_missing := array_append(v_missing, 'visible category'); end if;
  if not exists (select 1 from public.products prod where prod.business_id = v_business.id and prod.is_visible and prod.deleted_at is null) then v_missing := array_append(v_missing, 'visible product'); end if;
  if cardinality(v_missing) > 0 then
    raise exception 'setup incomplete: %', array_to_string(v_missing, ', ');
  end if;

  insert into public.approval_submissions (business_id, submitted_by, content_version, status)
  values (p_business_id, auth.uid(), v_business.content_version, 'pending')
  returning * into v_submission;

  update public.businesses
  set lifecycle_status = 'pending_approval'
  where id = p_business_id;

  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, after_data, metadata)
  values (auth.uid(), p_business_id, 'business_submitted_for_approval', 'approval_submission', v_submission.id,
    jsonb_build_object('content_version', v_submission.content_version, 'status', 'pending'), '{}'::jsonb)
  returning id into v_event_id;

  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message)
  select pm.user_id, p_business_id, v_event_id, 'info', 'Storefront submitted for approval',
    v_business.name || ' is ready for review.'
  from public.platform_members pm
  where pm.role = 'owner' and pm.disabled_at is null;

  return jsonb_build_object('submission_id', v_submission.id, 'content_version', v_submission.content_version);
end;
$$;

revoke execute on function public.submit_business_for_approval(uuid) from public;
grant execute on function public.submit_business_for_approval(uuid) to authenticated;
