-- Storage updates require SELECT visibility for the existing object. Keep that
-- visibility tenant-scoped so admins can manage only their own business assets.
create policy storefront_assets_member_read
  on storage.objects for select to authenticated
  using (
    bucket_id = 'storefront-assets'
    and public.has_business_role(public.storage_business_id(name), 'admin')
  );
