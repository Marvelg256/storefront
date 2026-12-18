-- Allow trusted platform intervention on suspended content without allowing
-- that content to become public during reactivation.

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
  if v_status = 'pending_approval' then
    raise exception 'business content is locked while it is pending_approval';
  end if;
  if v_status = 'suspended' then
    if not public.is_platform_owner() then
      raise exception 'business content is locked while it is suspended';
    end if;
    update public.businesses set content_version = content_version + 1 where id = p_business_id;
    return;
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
