-- Platform-owner visibility is intentionally broad, but lifecycle and
-- publication transitions must still go through trusted workflow functions.

create or replace function public.protect_business_control_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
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
