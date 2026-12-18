-- Phase 8 Slice 2: durable draft content, template configuration, and
-- immutable storefront revisions.

create table public.storefront_content (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  draft_content jsonb not null default '{}'::jsonb,
  onboarding_answers jsonb not null default '{}'::jsonb,
  schema_version integer not null default 1 check (schema_version > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint storefront_content_document_objects check (jsonb_typeof(draft_content) = 'object'),
  constraint storefront_content_answers_objects check (jsonb_typeof(onboarding_answers) = 'object')
);

alter table public.storefronts
  add column if not exists template_key text not null default 'editorial',
  add column if not exists template_version integer not null default 1,
  add column if not exists published_revision_id uuid;

alter table public.storefronts
  add constraint storefronts_template_key_check check (template_key in ('editorial', 'catalog', 'fresh', 'service')),
  add constraint storefronts_template_version_check check (template_version > 0);

create table public.storefront_revisions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  content_version integer not null check (content_version > 0),
  template_key text not null check (template_key in ('editorial', 'catalog', 'fresh', 'service')),
  template_version integer not null check (template_version > 0),
  content_document jsonb not null default '{}'::jsonb,
  theme_document jsonb not null default '{}'::jsonb,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint storefront_revisions_content_objects check (jsonb_typeof(content_document) = 'object'),
  constraint storefront_revisions_theme_objects check (jsonb_typeof(theme_document) = 'object')
);

alter table public.storefronts
  add constraint storefronts_published_revision_fk
  foreign key (published_revision_id) references public.storefront_revisions(id) on delete restrict;

alter table public.approval_submissions add column if not exists revision_id uuid;
alter table public.approval_submissions
  add constraint approval_submissions_revision_fk
  foreign key (revision_id) references public.storefront_revisions(id) on delete restrict;

create index storefront_revisions_business_created_idx
  on public.storefront_revisions (business_id, created_at desc);
create index storefront_revisions_business_version_idx
  on public.storefront_revisions (business_id, content_version);
create index storefront_revisions_template_idx
  on public.storefront_revisions (template_key, template_version);
create index approval_submissions_revision_idx
  on public.approval_submissions (revision_id);

-- Existing businesses receive a draft document containing only persisted
-- merchant values. No mock-era campaign/headline data is copied.
insert into public.storefront_content (business_id, draft_content)
select b.id,
  jsonb_strip_nulls(jsonb_build_object(
    'tagline', s.tagline,
    'description', s.description
  ))
from public.businesses b
join public.business_settings s on s.business_id = b.id
on conflict (business_id) do nothing;

-- Provisioning creates storefronts before this migration existed. This trigger
-- keeps the one-row content contract true for future provisioned businesses.
create or replace function public.ensure_storefront_content()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.storefront_content (business_id)
  values (new.business_id)
  on conflict (business_id) do nothing;
  return new;
end;
$$;

drop trigger if exists storefronts_ensure_content on public.storefronts;
create trigger storefronts_ensure_content
  after insert on public.storefronts
  for each row execute function public.ensure_storefront_content();

-- Existing live stores need a revision so their current public representation
-- is explicitly addressable. Values are copied only from persisted tables.
insert into public.storefront_revisions (
  business_id, content_version, template_key, template_version,
  content_document, theme_document, created_by
)
select b.id, b.content_version, s.template_key, s.template_version,
  coalesce(sc.draft_content, '{}'::jsonb),
  jsonb_strip_nulls(jsonb_build_object(
    'accentColor', bs.accent_color,
    'accentForeground', bs.accent_foreground,
    'secondaryColor', bs.secondary_color,
    'logoPath', bs.logo_path,
    'heroImagePath', bs.hero_image_path
  )),
  b.created_by
from public.businesses b
join public.storefronts s on s.business_id = b.id
join public.business_settings bs on bs.business_id = b.id
left join public.storefront_content sc on sc.business_id = b.id
where s.publication_status = 'live'
  and s.published_revision_id is null;

update public.storefronts s
set published_revision_id = r.id
from public.storefront_revisions r
where r.business_id = s.business_id
  and s.publication_status = 'live'
  and s.published_revision_id is null
  and r.content_version = s.published_content_version;

-- Draft content is tenant-scoped and participates in the existing safe
-- content-change lifecycle. Revision rows are never edited or deleted.
create or replace function public.protect_storefront_revision()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'storefront revisions are immutable';
end;
$$;

create trigger storefront_revisions_immutable
  before update or delete on public.storefront_revisions
  for each row execute function public.protect_storefront_revision();

create or replace function public.bump_storefront_content_version()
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

create or replace function public.guard_storefront_content_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_platform_owner() and pg_trigger_depth() = 1 then
    perform public.prepare_business_content_change(new.business_id);
  end if;
  return new;
end;
$$;

create trigger storefront_content_guard_change
  before update on public.storefront_content
  for each row execute function public.guard_storefront_content_change();
create trigger storefront_content_bump_version
  after update on public.storefront_content
  for each row execute function public.bump_storefront_content_version();

create trigger storefront_content_set_updated_at
  before update on public.storefront_content
  for each row execute function public.set_updated_at();

-- Protect template and revision pointers with the same workflow boundary as
-- existing publication fields.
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
       or new.published_revision_id is distinct from old.published_revision_id
       or new.published_at is distinct from old.published_at
       or new.unpublished_at is distinct from old.unpublished_at
       or new.template_key is distinct from old.template_key
       or new.template_version is distinct from old.template_version then
      raise exception 'storefront publication can only be changed by platform workflow';
    end if;
  end if;
  return new;
end;
$$;

alter table public.storefront_content enable row level security;
alter table public.storefront_revisions enable row level security;

create policy storefront_content_member_select
  on public.storefront_content for select to authenticated
  using (public.has_business_role(business_id, 'admin') or public.is_platform_owner());
create policy storefront_content_member_insert
  on public.storefront_content for insert to authenticated
  with check (public.has_business_role(business_id, 'admin'));
create policy storefront_content_member_update
  on public.storefront_content for update to authenticated
  using (public.has_business_role(business_id, 'admin'))
  with check (public.has_business_role(business_id, 'admin'));

create policy storefront_revisions_member_or_owner_select
  on public.storefront_revisions for select to authenticated
  using (public.has_business_role(business_id, 'admin') or public.is_platform_owner());

-- No direct INSERT/UPDATE/DELETE policies are granted for revisions. Trusted
-- approval functions create and publish them transactionally.

create or replace function public.get_public_storefront_revision(p_slug text)
returns table (
  business_id uuid,
  template_key text,
  template_version integer,
  content_version integer,
  content_document jsonb,
  theme_document jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select r.business_id, r.template_key, r.template_version, r.content_version,
    r.content_document, r.theme_document
  from public.businesses b
  join public.storefronts s on s.business_id = b.id
  join public.storefront_revisions r on r.id = s.published_revision_id
  where b.slug = lower(trim(p_slug))
    and b.lifecycle_status = 'approved'
    and b.suspended_at is null
    and s.publication_status = 'live'
    and s.published_content_version = r.content_version;
$$;

revoke execute on function public.get_public_storefront_revision(text) from public;
grant execute on function public.get_public_storefront_revision(text) to anon, authenticated;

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
  if not exists (select 1 from public.categories c where c.business_id = p_business_id and c.is_visible) then v_missing := array_append(v_missing, 'visible category'); end if;
  if not exists (select 1 from public.products prod where prod.business_id = p_business_id and prod.is_visible and prod.deleted_at is null) then v_missing := array_append(v_missing, 'visible product'); end if;
  if cardinality(v_missing) > 0 then raise exception 'setup incomplete: %', array_to_string(v_missing, ', '); end if;

  insert into public.storefront_revisions (business_id, content_version, template_key, template_version, content_document, theme_document, created_by)
  values (
    p_business_id, v_business.content_version, v_storefront.template_key, v_storefront.template_version,
    jsonb_strip_nulls(v_content.draft_content || jsonb_build_object('tagline', v_settings.tagline, 'description', v_settings.description)),
    jsonb_strip_nulls(jsonb_build_object('accentColor', v_settings.accent_color, 'accentForeground', v_settings.accent_foreground, 'secondaryColor', v_settings.secondary_color, 'logoPath', v_settings.logo_path, 'heroImagePath', v_settings.hero_image_path)),
    auth.uid()
  ) returning id into v_revision_id;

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

create or replace function public.approve_business_submission(p_submission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_submission public.approval_submissions%rowtype;
  v_business public.businesses%rowtype;
  v_revision public.storefront_revisions%rowtype;
  v_event_id uuid;
begin
  if not public.is_platform_owner() then raise exception 'platform owner authorization required'; end if;
  select * into v_submission from public.approval_submissions where id = p_submission_id for update;
  if not found or v_submission.status <> 'pending' then raise exception 'approval submission is no longer pending'; end if;
  select * into v_business from public.businesses where id = v_submission.business_id for update;
  if v_business.lifecycle_status <> 'pending_approval' then raise exception 'business is not pending approval'; end if;
  if v_submission.content_version <> v_business.content_version then raise exception 'business content changed after submission; request a new submission'; end if;
  select * into v_revision from public.storefront_revisions where id = v_submission.revision_id for update;
  if not found or v_revision.business_id <> v_business.id or v_revision.content_version <> v_submission.content_version then raise exception 'approval revision does not match submission'; end if;
  update public.approval_submissions set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), review_notes = null, change_request = null where id = v_submission.id;
  perform set_config('storefront.workflow', 'true', true);
  update public.businesses set lifecycle_status = 'approved', approved_at = now(), suspended_at = null where id = v_business.id;
  update public.storefronts set publication_status = 'live', published_revision_id = v_revision.id, published_content_version = v_revision.content_version, published_at = now(), unpublished_at = null where business_id = v_business.id;
  insert into public.platform_events (actor_user_id, business_id, action, entity_type, entity_id, before_data, after_data, metadata)
  values (auth.uid(), v_business.id, 'approved', 'approval_submission', v_submission.id, jsonb_build_object('business_status', v_business.lifecycle_status, 'publication_status', 'unpublished'), jsonb_build_object('business_status', 'approved', 'publication_status', 'live', 'content_version', v_revision.content_version, 'revision_id', v_revision.id), '{}') returning id into v_event_id;
  insert into public.notifications (recipient_user_id, business_id, event_id, type, title, message)
  select bm.user_id, v_business.id, v_event_id, 'success', 'Storefront approved', v_business.name || ' has been approved and is now live.'
  from public.business_members bm where bm.business_id = v_business.id and bm.role = 'admin' and bm.status = 'active';
  return jsonb_build_object('business_id', v_business.id, 'revision_id', v_revision.id, 'content_version', v_revision.content_version);
end;
$$;

revoke execute on function public.submit_business_for_approval(uuid) from public;
revoke execute on function public.approve_business_submission(uuid) from public;
grant execute on function public.submit_business_for_approval(uuid) to authenticated;
grant execute on function public.approve_business_submission(uuid) to authenticated;
