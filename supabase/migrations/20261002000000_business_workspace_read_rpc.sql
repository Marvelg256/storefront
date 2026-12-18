-- Consolidate the authenticated business workspace read path into one RPC.
-- Authorization remains enforced by auth.uid(), the membership check, and
-- the underlying table RLS policies. This function performs no mutations.

create or replace function public.get_business_workspace(p_business_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_workspace jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.business_members bm
    where bm.business_id = p_business_id
      and bm.user_id = auth.uid()
      and bm.role = 'admin'::public.business_member_role
      and bm.status = 'active'::public.business_member_status
  ) then
    raise exception 'Business admin access denied';
  end if;

  select jsonb_build_object(
    'business', (
      select jsonb_build_object(
        'id', b.id,
        'name', b.name,
        'slug', b.slug,
        'industry', b.industry,
        'lifecycle_status', b.lifecycle_status,
        'content_version', b.content_version
      )
      from public.businesses b
      where b.id = p_business_id
    ),
    'settings', (
      select to_jsonb(s)
      from public.business_settings s
      where s.business_id = p_business_id
    ),
    'storefront', (
      select jsonb_build_object(
        'publication_status', sf.publication_status,
        'published_content_version', sf.published_content_version,
        'published_at', sf.published_at
      )
      from public.storefronts sf
      where sf.business_id = p_business_id
    ),
    'categories', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'business_id', c.business_id,
        'slug', c.slug,
        'name', c.name,
        'description', c.description,
        'image_path', c.image_path,
        'sort_order', c.sort_order,
        'is_visible', c.is_visible
      ) order by c.sort_order, c.created_at, c.id)
      from public.categories c
      where c.business_id = p_business_id
    ), '[]'::jsonb),
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'business_id', p.business_id,
        'category_id', p.category_id,
        'slug', p.slug,
        'name', p.name,
        'tagline', p.tagline,
        'description', p.description,
        'price', p.price,
        'compare_at_price', p.compare_at_price,
        'currency_code', p.currency_code,
        'stock_status', p.stock_status,
        'is_visible', p.is_visible,
        'is_featured', p.is_featured,
        'sort_order', p.sort_order,
        'deleted_at', p.deleted_at
      ) order by p.sort_order, p.created_at, p.id)
      from public.products p
      where p.business_id = p_business_id
    ), '[]'::jsonb),
    'images', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pi.id,
        'business_id', pi.business_id,
        'product_id', pi.product_id,
        'storage_path', pi.storage_path,
        'alt_text', pi.alt_text,
        'sort_order', pi.sort_order,
        'is_primary', pi.is_primary
      ) order by pi.sort_order, pi.created_at, pi.id)
      from public.product_images pi
      where pi.business_id = p_business_id
    ), '[]'::jsonb),
    'approvals', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.id,
        'status', a.status,
        'content_version', a.content_version,
        'submitted_at', a.submitted_at,
        'review_notes', a.review_notes,
        'change_request', a.change_request
      ) order by a.submitted_at desc, a.id desc)
      from (
        select a.id, a.status, a.content_version, a.submitted_at, a.review_notes, a.change_request
        from public.approval_submissions a
        where a.business_id = p_business_id
        order by a.submitted_at desc, a.id desc
        limit 10
      ) a
    ), '[]'::jsonb)
  ) into v_workspace;

  if v_workspace->'business' is null then
    raise exception 'Business not found';
  end if;

  return v_workspace;
end;
$$;

revoke all on function public.get_business_workspace(uuid) from public;
grant execute on function public.get_business_workspace(uuid) to authenticated;
