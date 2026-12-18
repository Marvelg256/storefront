-- Keep the public settings surface column-explicit. RLS filters rows, not columns.
create or replace function public.get_public_storefront_settings(p_business_id uuid)
returns table (
  business_id uuid,
  tagline text,
  description text,
  logo_path text,
  hero_image_path text,
  accent_color text,
  accent_foreground text,
  secondary_color text,
  currency_code text,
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
  show_prices boolean,
  show_stock_status boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select s.business_id, s.tagline, s.description, s.logo_path, s.hero_image_path,
    s.accent_color, s.accent_foreground, s.secondary_color, s.currency_code,
    s.phone, s.whatsapp_number, s.public_email, s.address, s.opening_hours,
    s.whatsapp_message_template, s.instagram_url, s.x_url, s.facebook_url,
    s.website_url, s.show_prices, s.show_stock_status
  from public.business_settings s
  where s.business_id = p_business_id
    and public.is_live_business(s.business_id);
$$;

revoke execute on function public.get_public_storefront_settings(uuid) from public;
grant execute on function public.get_public_storefront_settings(uuid) to anon, authenticated;
