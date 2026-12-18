'use server';

import { revalidatePath } from 'next/cache';
import { requireBusinessAdmin } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { normalizeSlug } from '@/lib/business-admin/repository';

type ActionResult = { success: true } | { success: false; error: string };

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim();
}

function optional(formData: FormData, key: string) {
  const value = text(formData, key);
  return value || null;
}

function uuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function result(error?: { message?: string } | null): ActionResult {
  return error ? { success: false, error: error.message || 'The operation could not be completed.' } : { success: true };
}

function refresh(businessId: string, section?: string) {
  revalidatePath(`/dashboard/${businessId}`);
  if (section) revalidatePath(`/dashboard/${businessId}/${section}`);
}

async function editableBusiness(businessId: string) {
  await requireBusinessAdmin(businessId);
  const supabase = await createClient();
  const { data, error } = await supabase.from('businesses').select('lifecycle_status').eq('id', businessId).single();
  if (error) throw new Error(error.message);
  if (data.lifecycle_status !== 'setup' && data.lifecycle_status !== 'approved') throw new Error('This business is not currently editable.');
  return supabase;
}

export async function updateBusinessSettingsAction(businessId: string, formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await editableBusiness(businessId);
    const name = text(formData, 'name');
    if (name.length < 2 || name.length > 120) return { success: false, error: 'Business name must be between 2 and 120 characters.' };
    const email = optional(formData, 'public_email');
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return { success: false, error: 'Enter a valid public email.' };
    const urls = ['instagram_url', 'x_url', 'facebook_url', 'website_url'];
    for (const field of urls) {
      const value = optional(formData, field);
      if (value && !/^https?:\/\/\S+$/i.test(value)) return { success: false, error: `${field.replace('_url', '')} must be a valid URL.` };
    }
    const { error: businessError } = await supabase.from('businesses').update({ name }).eq('id', businessId);
    if (businessError) return result(businessError);
    const { error } = await supabase.from('business_settings').update({
      tagline: optional(formData, 'tagline'), description: optional(formData, 'description'),
      accent_color: optional(formData, 'accent_color'), accent_foreground: optional(formData, 'accent_foreground'),
      secondary_color: optional(formData, 'secondary_color'), currency_code: text(formData, 'currency_code').toUpperCase() || 'USD',
      phone: optional(formData, 'phone'), whatsapp_number: optional(formData, 'whatsapp_number'), public_email: email,
      address: optional(formData, 'address'), opening_hours: optional(formData, 'opening_hours'),
      whatsapp_message_template: optional(formData, 'whatsapp_message_template'),
      instagram_url: optional(formData, 'instagram_url'), x_url: optional(formData, 'x_url'),
      facebook_url: optional(formData, 'facebook_url'), website_url: optional(formData, 'website_url'),
      show_prices: formData.get('show_prices') === 'on', show_stock_status: formData.get('show_stock_status') === 'on',
    }).eq('business_id', businessId);
    if (error) return result(error);
    refresh(businessId, 'settings');
    return { success: true };
  } catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to save settings.' }; }
}

export async function saveCategoryAction(businessId: string, categoryId: string | null, formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await editableBusiness(businessId);
    const name = text(formData, 'name');
    const slug = normalizeSlug(text(formData, 'slug') || name);
    if (name.length < 2 || name.length > 100 || !slug) return { success: false, error: 'Category name and a valid slug are required.' };
    const payload = { business_id: businessId, name, slug, description: optional(formData, 'description'), image_path: optional(formData, 'image_path'), sort_order: Number(formData.get('sort_order') || 0), is_visible: formData.get('is_visible') === 'on' };
    const query = categoryId ? supabase.from('categories').update(payload).eq('id', categoryId).eq('business_id', businessId) : supabase.from('categories').insert(payload);
    const { error } = await query;
    if (error) return result(error);
    refresh(businessId, 'categories'); return { success: true };
  } catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to save category.' }; }
}

export async function deleteCategoryAction(businessId: string, categoryId: string): Promise<ActionResult> {
  try { const supabase = await editableBusiness(businessId); const { error } = await supabase.from('categories').delete().eq('id', categoryId).eq('business_id', businessId); if (error) return result(error); refresh(businessId, 'categories'); return { success: true }; }
  catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to delete category.' }; }
}

export async function saveProductAction(businessId: string, productId: string | null, formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await editableBusiness(businessId);
    const name = text(formData, 'name'); const slug = normalizeSlug(text(formData, 'slug') || name); const categoryId = text(formData, 'category_id');
    const priceText = text(formData, 'price'); const compareText = text(formData, 'compare_at_price');
    if (name.length < 2 || !slug || !uuid(categoryId)) return { success: false, error: 'Product name, slug, and category are required.' };
    const payload = { business_id: businessId, category_id: categoryId, name, slug, tagline: optional(formData, 'tagline'), description: optional(formData, 'description'), price: priceText ? Number(priceText) : null, compare_at_price: compareText ? Number(compareText) : null, currency_code: text(formData, 'currency_code').toUpperCase() || 'USD', stock_status: text(formData, 'stock_status') || 'in_stock', is_visible: formData.get('is_visible') === 'on', is_featured: formData.get('is_featured') === 'on', sort_order: Number(formData.get('sort_order') || 0), deleted_at: null };
    if (payload.price !== null && (!Number.isFinite(payload.price) || payload.price < 0)) return { success: false, error: 'Price must be a non-negative number.' };
    const query = productId ? supabase.from('products').update(payload).eq('id', productId).eq('business_id', businessId) : supabase.from('products').insert(payload);
    const { error } = await query; if (error) return result(error); refresh(businessId, 'products'); return { success: true };
  } catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to save product.' }; }
}

export async function deleteProductAction(businessId: string, productId: string): Promise<ActionResult> {
  try { const supabase = await editableBusiness(businessId); const { error } = await supabase.from('products').update({ deleted_at: new Date().toISOString(), is_visible: false }).eq('id', productId).eq('business_id', businessId); if (error) return result(error); refresh(businessId, 'products'); return { success: true }; }
  catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to remove product.' }; }
}

export async function restoreProductAction(businessId: string, productId: string): Promise<ActionResult> {
  try { const supabase = await editableBusiness(businessId); const { error } = await supabase.from('products').update({ deleted_at: null, is_visible: true }).eq('id', productId).eq('business_id', businessId); if (error) return result(error); refresh(businessId, 'products'); return { success: true }; }
  catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to restore product.' }; }
}

export async function submitApprovalAction(businessId: string): Promise<ActionResult> {
  try { await requireBusinessAdmin(businessId); const { data, error } = await (await createClient()).rpc('submit_business_for_approval', { p_business_id: businessId }); if (error) return result(error); if (!data) return { success: false, error: 'Approval submission was not created.' }; refresh(businessId, 'approval'); return { success: true }; }
  catch (error) { return { success: false, error: error instanceof Error ? error.message : 'Unable to submit for approval.' }; }
}

export async function markBusinessNotificationsReadAction(businessId: string): Promise<ActionResult> {
  try {
    const { user } = await requireBusinessAdmin(businessId);
    const supabase = await createClient();
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('recipient_user_id', user.id)
      .is('read_at', null);
    if (error) return result(error);
    refresh(businessId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unable to mark alerts as read.' };
  }
}

