-- V1 media hardening: bounded assets, authoritative metadata, and private
-- server-mediated uploads. Existing rows remain valid; their metadata is
-- nullable because historical storage objects cannot be measured safely here.

alter table public.product_images
  add column if not exists byte_size bigint,
  add column if not exists mime_type text,
  add column if not exists width integer,
  add column if not exists height integer;

alter table public.business_settings
  add column if not exists logo_bytes bigint,
  add column if not exists logo_mime_type text,
  add column if not exists logo_width integer,
  add column if not exists logo_height integer,
  add column if not exists hero_bytes bigint,
  add column if not exists hero_mime_type text,
  add column if not exists hero_width integer,
  add column if not exists hero_height integer;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'product_images_media_metadata_check') then
    alter table public.product_images add constraint product_images_media_metadata_check check (
      (byte_size is null or byte_size between 1 and 3145728)
      and (mime_type is null or mime_type in ('image/jpeg', 'image/png', 'image/webp'))
      and (width is null or width between 1 and 4096)
      and (height is null or height between 1 and 4096)
      and ((byte_size is null and mime_type is null and width is null and height is null)
        or (byte_size is not null and mime_type is not null and width is not null and height is not null))
    );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'business_settings_media_metadata_check') then
    alter table public.business_settings add constraint business_settings_media_metadata_check check (
      (logo_bytes is null or logo_bytes between 1 and 3145728)
      and (logo_mime_type is null or logo_mime_type in ('image/jpeg', 'image/png', 'image/webp'))
      and (logo_width is null or logo_width between 1 and 4096)
      and (logo_height is null or logo_height between 1 and 4096)
      and ((logo_path is null and logo_bytes is null and logo_mime_type is null and logo_width is null and logo_height is null)
        or (logo_path is not null and logo_bytes is not null and logo_mime_type is not null and logo_width is not null and logo_height is not null)
        or (logo_path is not null and logo_bytes is null and logo_mime_type is null and logo_width is null and logo_height is null))
      and (hero_bytes is null or hero_bytes between 1 and 3145728)
      and (hero_mime_type is null or hero_mime_type in ('image/jpeg', 'image/png', 'image/webp'))
      and (hero_width is null or hero_width between 1 and 4096)
      and (hero_height is null or hero_height between 1 and 4096)
      and ((hero_image_path is null and hero_bytes is null and hero_mime_type is null and hero_width is null and hero_height is null)
        or (hero_image_path is not null and hero_bytes is not null and hero_mime_type is not null and hero_width is not null and hero_height is not null)
        or (hero_image_path is not null and hero_bytes is null and hero_mime_type is null and hero_width is null and hero_height is null))
    );
  end if;
end $$;

create or replace function public.business_media_usage_bytes(p_business_id uuid)
returns bigint
language sql
security invoker
set search_path = public
as $$
  select coalesce((select sum(byte_size) from public.product_images where business_id = p_business_id), 0)
       + coalesce((select sum(bytes) from (select logo_bytes as bytes from public.business_settings where business_id = p_business_id union all select hero_bytes from public.business_settings where business_id = p_business_id) media where bytes is not null), 0);
$$;

revoke all on function public.business_media_usage_bytes(uuid) from public;
grant execute on function public.business_media_usage_bytes(uuid) to authenticated;

create or replace function public.enforce_business_media_quota()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  usage_bytes bigint;
  next_bytes bigint;
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtextextended(new.business_id::text, 0));
    usage_bytes := public.business_media_usage_bytes(new.business_id);
  elsif tg_op = 'UPDATE' then
    perform pg_advisory_xact_lock(hashtextextended(new.business_id::text, 0));
    usage_bytes := public.business_media_usage_bytes(new.business_id);
  else
    perform pg_advisory_xact_lock(hashtextextended(old.business_id::text, 0));
    usage_bytes := public.business_media_usage_bytes(old.business_id);
  end if;
  if tg_table_name = 'product_images' then
    if tg_op = 'UPDATE' then usage_bytes := usage_bytes - coalesce(old.byte_size, 0); end if;
    next_bytes := usage_bytes + coalesce(new.byte_size, 0);
  else
    if tg_op = 'UPDATE' then
      usage_bytes := usage_bytes - coalesce(old.logo_bytes, 0) - coalesce(old.hero_bytes, 0);
    end if;
    next_bytes := usage_bytes + coalesce(new.logo_bytes, 0) + coalesce(new.hero_bytes, 0);
  end if;
  if next_bytes > 104857600 then
    raise exception 'Business image storage quota exceeded (100 MB).';
  end if;
  return new;
end $$;

drop trigger if exists product_images_enforce_media_quota on public.product_images;
create trigger product_images_enforce_media_quota
before insert or update on public.product_images
for each row execute function public.enforce_business_media_quota();

drop trigger if exists business_settings_enforce_media_quota on public.business_settings;
create trigger business_settings_enforce_media_quota
before insert or update on public.business_settings
for each row execute function public.enforce_business_media_quota();

-- All application uploads now pass through the authenticated server route,
-- which validates actual bytes and dimensions before using the server-only
-- storage client. Public delivery remains signed/private and read-only.
drop policy if exists storefront_assets_member_upload on storage.objects;
drop policy if exists storefront_assets_member_update on storage.objects;
drop policy if exists storefront_assets_member_delete on storage.objects;
