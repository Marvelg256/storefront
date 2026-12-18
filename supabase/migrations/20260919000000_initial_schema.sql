-- STOREfront database and security foundation.
-- This migration intentionally does not implement workflow mutations. Those should
-- be added as authenticated, transactional functions in a later phase.

create extension if not exists pgcrypto;

create type public.platform_member_role as enum ('owner');
create type public.business_lifecycle_status as enum (
  'draft',
  'setup',
  'pending_approval',
  'approved',
  'suspended'
);
create type public.business_member_role as enum ('admin');
create type public.business_member_status as enum ('invited', 'active', 'suspended', 'removed');
create type public.storefront_publication_status as enum ('unpublished', 'live');
create type public.approval_submission_status as enum (
  'pending',
  'approved',
  'changes_requested',
  'withdrawn'
);
create type public.product_stock_status as enum (
  'in_stock',
  'low_stock',
  'made_to_order',
  'sold_out'
);
create type public.notification_type as enum ('info', 'warning', 'alert', 'success');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.platform_members (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role public.platform_member_role not null default 'owner',
  created_at timestamptz not null default now(),
  disabled_at timestamptz
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null,
  industry text,
  lifecycle_status public.business_lifecycle_status not null default 'draft',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz,
  suspended_at timestamptz,
  content_version integer not null default 1 check (content_version > 0),
  constraint businesses_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint businesses_slug_normalized check (slug = lower(slug)),
  constraint businesses_slug_not_reserved check (
    slug <> all (array[
      'platform', 'dashboard', 'admin', 'api', 'auth', 'settings',
      'login', 'signup', 'favicon', 'favicon.ico', 'robots', 'robots.txt',
      'sitemap', 'sitemap.xml'
    ])
  )
);

create unique index businesses_slug_unique_idx on public.businesses (lower(slug));
create index businesses_lifecycle_status_idx on public.businesses (lifecycle_status);
create index businesses_created_by_idx on public.businesses (created_by);

create table public.business_members (
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.business_member_role not null default 'admin',
  status public.business_member_status not null default 'invited',
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  removed_at timestamptz,
  primary key (business_id, user_id)
);

create index business_members_user_status_idx
  on public.business_members (user_id, status);
create index business_members_business_status_idx
  on public.business_members (business_id, status);

create table public.storefronts (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  publication_status public.storefront_publication_status not null default 'unpublished',
  published_content_version integer,
  published_at timestamptz,
  unpublished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint storefronts_published_version_check check (
    publication_status = 'unpublished' or published_content_version is not null
  )
);

create index storefronts_publication_status_idx on public.storefronts (publication_status);

create table public.business_settings (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  tagline text,
  description text,
  logo_path text,
  hero_image_path text,
  accent_color text,
  accent_foreground text,
  secondary_color text,
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  phone text,
  whatsapp_number text,
  public_email text,
  address text,
  opening_hours text,
  whatsapp_message_template text,
  instagram_url text,
  x_url text,
  facebook_url text,
  website_url text,
  show_prices boolean not null default true,
  show_stock_status boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  image_path text,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint categories_slug_normalized check (slug = lower(slug)),
  unique (business_id, slug),
  unique (business_id, id)
);

create index categories_business_sort_idx on public.categories (business_id, sort_order);
create index categories_business_visible_idx on public.categories (business_id, is_visible);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category_id uuid not null,
  slug text not null,
  name text not null,
  tagline text,
  description text,
  price numeric(12, 2) check (price is null or price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  stock_status public.product_stock_status not null default 'in_stock',
  is_visible boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint products_slug_normalized check (slug = lower(slug)),
  unique (business_id, slug),
  unique (business_id, id),
  constraint products_category_same_business_fk
    foreign key (business_id, category_id)
    references public.categories (business_id, id)
    on delete restrict
);

create index products_business_visible_idx
  on public.products (business_id, is_visible)
  where deleted_at is null;
create index products_business_category_idx on public.products (business_id, category_id);
create index products_business_featured_idx
  on public.products (business_id, is_featured)
  where deleted_at is null;

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid not null,
  storage_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  constraint product_images_product_same_business_fk
    foreign key (business_id, product_id)
    references public.products (business_id, id)
    on delete cascade,
  constraint product_images_storage_path_check check (
    storage_path ~ '^businesses/[0-9a-f-]{36}/products/[0-9a-f-]{36}/[^/]+$'
  )
);

create index product_images_product_sort_idx
  on public.product_images (business_id, product_id, sort_order);
create unique index product_images_one_primary_idx
  on public.product_images (product_id)
  where is_primary;

create table public.approval_submissions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id) on delete restrict,
  content_version integer not null check (content_version > 0),
  status public.approval_submission_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  change_request text,
  created_at timestamptz not null default now()
);

create unique index approval_submissions_one_pending_idx
  on public.approval_submissions (business_id)
  where status = 'pending';
create index approval_submissions_queue_idx
  on public.approval_submissions (status, submitted_at desc);
create index approval_submissions_business_idx
  on public.approval_submissions (business_id, submitted_at desc);

create table public.platform_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  business_id uuid references public.businesses(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index platform_events_business_created_idx
  on public.platform_events (business_id, created_at desc);
create index platform_events_entity_idx
  on public.platform_events (entity_type, entity_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  event_id uuid references public.platform_events(id) on delete set null,
  type public.notification_type not null default 'info',
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_recipient_unread_idx
  on public.notifications (recipient_user_id, created_at desc)
  where read_at is null;
create index notifications_business_idx
  on public.notifications (business_id, created_at desc);

-- Authorization helpers intentionally read membership tables directly instead of
-- trusting user metadata. They are narrowly scoped and safe for use in policies.
create or replace function public.is_platform_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.platform_members pm
    where pm.user_id = (select auth.uid())
      and pm.role = 'owner'
      and pm.disabled_at is null
  );
$$;

create or replace function public.is_business_member(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.business_members bm
    where bm.business_id = p_business_id
      and bm.user_id = (select auth.uid())
      and bm.status = 'active'
  );
$$;

create or replace function public.has_business_role(p_business_id uuid, p_role public.business_member_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.business_members bm
    where bm.business_id = p_business_id
      and bm.user_id = (select auth.uid())
      and bm.status = 'active'
      and bm.role = p_role
  );
$$;

create or replace function public.is_live_business(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.businesses b
    join public.storefronts s on s.business_id = b.id
    where b.id = p_business_id
      and b.lifecycle_status = 'approved'
      and b.suspended_at is null
      and s.publication_status = 'live'
  );
$$;

create or replace function public.storage_business_id(p_name text)
returns uuid
language plpgsql
immutable
set search_path = public
as $$
begin
  if split_part(p_name, '/', 1) <> 'businesses' then
    return null;
  end if;
  return split_part(p_name, '/', 2)::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

create or replace function public.initialize_business_records()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.storefronts (business_id) values (new.id);
  insert into public.business_settings (business_id) values (new.id);
  return new;
end;
$$;

create trigger on_business_created_initialize_records
  after insert on public.businesses
  for each row execute function public.initialize_business_records();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger businesses_set_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();
create trigger storefronts_set_updated_at
  before update on public.storefronts
  for each row execute function public.set_updated_at();
create trigger business_settings_set_updated_at
  before update on public.business_settings
  for each row execute function public.set_updated_at();
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Lifecycle/publication fields are protected from ordinary authenticated business
-- member updates. Later workflow functions can perform these changes transactionally.
create or replace function public.protect_business_control_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_platform_owner() then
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

create trigger businesses_protect_control_fields
  before update on public.businesses
  for each row execute function public.protect_business_control_fields();

create or replace function public.protect_storefront_publication()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_platform_owner() then
    if new.business_id is distinct from old.business_id
       or new.publication_status is distinct from old.publication_status
       or new.published_content_version is distinct from old.published_content_version
       or new.published_at is distinct from old.published_at
       or new.unpublished_at is distinct from old.unpublished_at then
      raise exception 'storefront publication can only be changed by platform workflow';
    end if;
  end if;
  return new;
end;
$$;

create trigger storefronts_protect_publication
  before update on public.storefronts
  for each row execute function public.protect_storefront_publication();

create or replace function public.protect_tenant_business_id()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_platform_owner()
     and new.business_id is distinct from old.business_id then
    raise exception 'tenant ownership cannot be changed by a business member';
  end if;
  return new;
end;
$$;

create trigger business_settings_protect_business_id
  before update on public.business_settings
  for each row execute function public.protect_tenant_business_id();
create trigger categories_protect_business_id
  before update on public.categories
  for each row execute function public.protect_tenant_business_id();
create trigger products_protect_business_id
  before update on public.products
  for each row execute function public.protect_tenant_business_id();
create trigger product_images_protect_business_id
  before update on public.product_images
  for each row execute function public.protect_tenant_business_id();

create or replace function public.protect_notification_content()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_platform_owner()
     and (
       new.id is distinct from old.id
       or new.recipient_user_id is distinct from old.recipient_user_id
       or new.business_id is distinct from old.business_id
       or new.event_id is distinct from old.event_id
       or new.type is distinct from old.type
       or new.title is distinct from old.title
       or new.message is distinct from old.message
       or new.created_at is distinct from old.created_at
     ) then
    raise exception 'notification content is immutable to recipients';
  end if;
  return new;
end;
$$;

create trigger notifications_protect_content
  before update on public.notifications
  for each row execute function public.protect_notification_content();

create or replace function public.protect_platform_events()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'platform events are immutable';
end;
$$;

create trigger platform_events_immutable_update
  before update or delete on public.platform_events
  for each row execute function public.protect_platform_events();

create or replace function public.validate_product_image_path()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.storage_path not like 'businesses/' || new.business_id::text || '/products/' || new.product_id::text || '/%' then
    raise exception 'product image storage path does not match its business and product';
  end if;
  return new;
end;
$$;

create trigger product_images_validate_path
  before insert or update on public.product_images
  for each row execute function public.validate_product_image_path();

alter table public.profiles enable row level security;
alter table public.platform_members enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.storefronts enable row level security;
alter table public.business_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.approval_submissions enable row level security;
alter table public.platform_events enable row level security;
alter table public.notifications enable row level security;

create policy profiles_select_self_or_platform_owner
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_platform_owner());
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy platform_members_platform_owner_select
  on public.platform_members for select to authenticated
  using (public.is_platform_owner());
create policy platform_members_platform_owner_manage
  on public.platform_members for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy businesses_select_authorized
  on public.businesses for select to authenticated
  using (public.is_platform_owner() or public.is_business_member(id));
create policy businesses_platform_owner_insert
  on public.businesses for insert to authenticated
  with check (public.is_platform_owner());
create policy businesses_update_platform_or_member
  on public.businesses for update to authenticated
  using (public.is_platform_owner() or public.is_business_member(id))
  with check (public.is_platform_owner() or public.is_business_member(id));
create policy businesses_platform_owner_delete
  on public.businesses for delete to authenticated
  using (public.is_platform_owner());

create policy business_members_select_self_or_platform_owner
  on public.business_members for select to authenticated
  using (user_id = (select auth.uid()) or public.is_platform_owner());
create policy business_members_platform_owner_manage
  on public.business_members for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy storefronts_public_live_select
  on public.storefronts for select to anon, authenticated
  using (public.is_live_business(business_id));
create policy storefronts_authenticated_select
  on public.storefronts for select to authenticated
  using (public.is_platform_owner() or public.is_business_member(business_id));
create policy storefronts_platform_owner_manage
  on public.storefronts for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy business_settings_public_live_select
  on public.business_settings for select to anon, authenticated
  using (public.is_live_business(business_id));
create policy business_settings_authenticated_select
  on public.business_settings for select to authenticated
  using (public.is_platform_owner() or public.is_business_member(business_id));
create policy business_settings_business_admin_update
  on public.business_settings for update to authenticated
  using (public.has_business_role(business_id, 'admin'))
  with check (public.has_business_role(business_id, 'admin'));
create policy business_settings_platform_owner_manage
  on public.business_settings for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy categories_public_live_select
  on public.categories for select to anon, authenticated
  using (public.is_live_business(business_id) and is_visible);
create policy categories_authenticated_select
  on public.categories for select to authenticated
  using (public.is_platform_owner() or public.is_business_member(business_id));
create policy categories_business_admin_manage
  on public.categories for all to authenticated
  using (public.has_business_role(business_id, 'admin'))
  with check (public.has_business_role(business_id, 'admin'));
create policy categories_platform_owner_manage
  on public.categories for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy products_public_live_select
  on public.products for select to anon, authenticated
  using (public.is_live_business(business_id) and is_visible and deleted_at is null);
create policy products_authenticated_select
  on public.products for select to authenticated
  using (public.is_platform_owner() or public.is_business_member(business_id));
create policy products_business_admin_manage
  on public.products for all to authenticated
  using (public.has_business_role(business_id, 'admin'))
  with check (public.has_business_role(business_id, 'admin'));
create policy products_platform_owner_manage
  on public.products for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy product_images_public_live_select
  on public.product_images for select to anon, authenticated
  using (
    public.is_live_business(business_id)
    and exists (
      select 1 from public.products p
      where p.business_id = product_images.business_id
        and p.id = product_images.product_id
        and p.is_visible
        and p.deleted_at is null
    )
  );
create policy product_images_authenticated_select
  on public.product_images for select to authenticated
  using (public.is_platform_owner() or public.is_business_member(business_id));
create policy product_images_business_admin_manage
  on public.product_images for all to authenticated
  using (public.has_business_role(business_id, 'admin'))
  with check (public.has_business_role(business_id, 'admin'));
create policy product_images_platform_owner_manage
  on public.product_images for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy approval_submissions_select_authorized
  on public.approval_submissions for select to authenticated
  using (
    public.is_platform_owner()
    or public.is_business_member(business_id)
  );
create policy approval_submissions_business_admin_insert
  on public.approval_submissions for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and public.has_business_role(business_id, 'admin')
    and exists (
      select 1 from public.businesses b
      where b.id = approval_submissions.business_id
        and b.lifecycle_status = 'setup'
        and approval_submissions.content_version = b.content_version
    )
  );
create policy approval_submissions_platform_owner_manage
  on public.approval_submissions for all to authenticated
  using (public.is_platform_owner())
  with check (public.is_platform_owner());

create policy platform_events_platform_owner_select
  on public.platform_events for select to authenticated
  using (public.is_platform_owner());

create policy notifications_recipient_select
  on public.notifications for select to authenticated
  using (recipient_user_id = (select auth.uid()));
create policy notifications_recipient_update_read_state
  on public.notifications for update to authenticated
  using (recipient_user_id = (select auth.uid()))
  with check (recipient_user_id = (select auth.uid()));

-- SECURITY DEFINER helpers are not callable by anonymous clients. The two helpers
-- needed by public read policies expose only public/live state or path parsing.
revoke execute on function public.is_platform_owner() from public;
revoke execute on function public.is_business_member(uuid) from public;
revoke execute on function public.has_business_role(uuid, public.business_member_role) from public;
grant execute on function public.is_platform_owner() to authenticated;
grant execute on function public.is_business_member(uuid) to authenticated;
grant execute on function public.has_business_role(uuid, public.business_member_role) to authenticated;
grant execute on function public.is_live_business(uuid) to anon, authenticated;
grant execute on function public.storage_business_id(text) to anon, authenticated;

-- Storage remains private by default. Public storefront URLs should use signed
-- URLs until a later phase deliberately chooses a public asset strategy.
insert into storage.buckets (id, name, public)
values ('storefront-assets', 'storefront-assets', false)
on conflict (id) do nothing;

create policy storefront_assets_member_upload
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'storefront-assets'
    and name ~ '^businesses/[0-9a-f-]{36}/(branding|products)/'
    and public.has_business_role(public.storage_business_id(name), 'admin')
  );

create policy storefront_assets_member_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'storefront-assets'
    and public.has_business_role(public.storage_business_id(name), 'admin')
  )
  with check (
    bucket_id = 'storefront-assets'
    and name ~ '^businesses/[0-9a-f-]{36}/(branding|products)/'
    and public.has_business_role(public.storage_business_id(name), 'admin')
  );

create policy storefront_assets_member_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'storefront-assets'
    and public.has_business_role(public.storage_business_id(name), 'admin')
  );

create policy storefront_assets_public_live_read
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'storefront-assets'
    and public.is_live_business(public.storage_business_id(name))
  );
