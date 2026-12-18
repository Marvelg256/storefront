-- Phase 8 integrity hardening.
-- Keeps template selection, approval revisions, and public lifecycle state aligned.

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
  if not public.has_business_role(p_business_id, 'admin') then
    raise exception 'active business admin membership required';
  end if;
  if jsonb_typeof(p_draft_content) <> 'object' then
    raise exception 'storefront content must be an object';
  end if;
  if v_template_key not in ('editorial', 'catalog', 'fresh', 'service') or v_template_version <> 1 then
    raise exception 'unsupported storefront template or version';
  end if;
  if p_onboarding_answers is not null and jsonb_typeof(p_onboarding_answers) <> 'object' then
    raise exception 'onboarding answers must be an object';
  end if;

  -- Updating content first lets the existing content-change trigger move a live
  -- business back into setup before the template configuration is synchronized.
  update public.storefront_content
  set draft_content = p_draft_content,
      onboarding_answers = coalesce(p_onboarding_answers, onboarding_answers)
  where business_id = p_business_id
  returning * into v_content;
  if not found then raise exception 'storefront content is not initialized'; end if;

  update public.storefronts
  set template_key = v_template_key,
      template_version = v_template_version
  where business_id = p_business_id;

  return v_content;
end;
$$;

revoke execute on function public.save_storefront_draft(uuid, jsonb, jsonb) from public;
grant execute on function public.save_storefront_draft(uuid, jsonb, jsonb) to authenticated;

-- Platform Owners may operate the platform, but their direct edits to public
-- business/catalog data must enter the same re-review lifecycle as admin edits.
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
  if v_status = 'approved' then
    perform set_config('storefront.workflow', 'true', true);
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
  if auth.uid() is not null and pg_trigger_depth() = 1 then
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
  if auth.uid() is not null and pg_trigger_depth() = 1
     and (new.name is distinct from old.name or new.industry is distinct from old.industry or new.slug is distinct from old.slug) then
    perform public.prepare_business_content_change(new.id);
  end if;
  return new;
end;
$$;

create or replace function public.guard_storefront_content_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and pg_trigger_depth() = 1 then
    perform public.prepare_business_content_change(new.business_id);
  end if;
  return new;
end;
$$;

-- A revision is historical evidence. It must survive deletion of its parent;
-- business deletion therefore fails once revision history exists.
alter table public.storefront_revisions
  drop constraint if exists storefront_revisions_business_id_fkey;
alter table public.storefront_revisions
  add constraint storefront_revisions_business_id_fkey
  foreign key (business_id) references public.businesses(id) on delete restrict;

create or replace function public.submit_business_for_approval(p_business_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses%rowtype;
  v_storefront public.storefronts%rowtype;
  v_settings public.business_settings%rowtype;
  v_content public.storefront_content%rowtype;
  v_submission public.approval_submissions%rowtype;
  v_revision_id uuid;
  v_event_id uuid;
  v_missing text[] := array[]::text[];
begin
  if not public.has_business_role(p_business_id, 'admin') then raise exception 'active business admin membership required'; end if;
  select * into v_business from public.businesses where id = p_business_id for update;
  if not found then raise exception 'business not found'; end if;
  if v_business.lifecycle_status <> 'setup' then raise exception 'only businesses in setup can be submitted'; end if;
  select * into v_storefront from public.storefronts where business_id = p_business_id for update;
  select * into v_settings from public.business_settings where business_id = p_business_id;
  select * into v_content from public.storefront_content where business_id = p_business_id;
  if v_content.business_id is null then raise exception 'storefront content is not initialized'; end if;
  if nullif(trim(v_business.name), '') is null then v_missing := array_append(v_missing, 'business identity'); end if;
  if nullif(trim(v_settings.description), '') is null and nullif(trim(v_content.draft_content->>'description'), '') is null then v_missing := array_append(v_missing, 'description'); end if;
  if nullif(trim(v_settings.logo_path), '') is null then v_missing := array_append(v_missing, 'logo'); end if;
  if nullif(trim(v_settings.whatsapp_number), '') is null then v_missing := array_append(v_missing, 'WhatsApp'); end if;
  if v_storefront.template_key in ('catalog', 'fresh', 'editorial') then
    if not exists (select 1 from public.categories c where c.business_id = p_business_id and c.is_visible) then v_missing := array_append(v_missing, 'visible category'); end if;
    if not exists (select 1 from public.products prod where prod.business_id = p_business_id and prod.is_visible and prod.deleted_at is null) then v_missing := array_append(v_missing, 'visible product'); end if;
  end if;
  if cardinality(v_missing) > 0 then raise exception 'setup incomplete: %', array_to_string(v_missing, ', '); end if;

  insert into public.storefront_revisions (business_id, content_version, template_key, template_version, content_document, theme_document, created_by)
  values (p_business_id, v_business.content_version, v_storefront.template_key, v_storefront.template_version,
    jsonb_strip_nulls(v_content.draft_content || jsonb_build_object('tagline', v_settings.tagline, 'description', v_settings.description)),
    jsonb_strip_nulls(jsonb_build_object('accentColor', v_settings.accent_color, 'accentForeground', v_settings.accent_foreground, 'secondaryColor', v_settings.secondary_color, 'logoPath', v_settings.logo_path, 'heroImagePath', v_settings.hero_image_path)), auth.uid())
  returning id into v_revision_id;
  insert into public.approval_submissions (business_id, submitted_by, content_version, revision_id, status)
  values (p_business_id, auth.uid(), v_business.content_version, v_revision_id, 'pending') returning * into v_submission;
  perform set_config('storefront.workflow', 'true', true);
  update public.businesses set lifecycle_status = 'pending_approval' where id = p_business_id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, after_data, metadata)
  values (auth.uid(), p_business_id, 'business_submitted_for_approval', 'approval_submission', v_submission.id, jsonb_build_object('content_version', v_submission.content_version, 'revision_id', v_revision_id, 'status', 'pending'), '{}'::jsonb) returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message)
  select pm.user_id, p_business_id, v_event_id, 'info', 'Storefront submitted for approval', v_business.name || ' is ready for review.'
  from public.platform_members pm where pm.role = 'owner' and pm.disabled_at is null;
  return jsonb_build_object('submission_id', v_submission.id, 'revision_id', v_revision_id, 'content_version', v_submission.content_version);
end;
$$;
