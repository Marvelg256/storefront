-- Public storefront projection. Do not grant anonymous access to the private
-- businesses base table; expose only the fields required by the storefront.
create or replace function public.get_public_storefront_business(p_slug text)
returns table (
  id uuid,
  slug text,
  name text,
  industry text,
  lifecycle_status public.business_lifecycle_status,
  content_version integer
)
language sql
stable
security definer
set search_path = public
as $$
  select b.id, b.slug, b.name, b.industry, b.lifecycle_status, b.content_version
  from public.businesses b
  join public.storefronts s on s.business_id = b.id
  where b.slug = lower(trim(p_slug))
    and b.lifecycle_status = 'approved'
    and b.suspended_at is null
    and s.publication_status = 'live';
$$;

revoke execute on function public.get_public_storefront_business(text) from public;
grant execute on function public.get_public_storefront_business(text) to anon, authenticated;
