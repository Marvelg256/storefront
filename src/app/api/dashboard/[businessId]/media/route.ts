import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { requireBusinessAdmin } from '@/lib/auth/authorization';
import { IMAGE_LIMITS, MEDIA_BUCKET, type ImageUploadKind } from '@/lib/media/image-constraints';
import { readImageMetadata } from '@/lib/media/image-metadata';

export const runtime = 'nodejs';

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function fail(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export async function POST(request: Request, context: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await context.params;
  if (!isUuid(businessId)) return fail('Invalid business.');

  try {
    await requireBusinessAdmin(businessId);
    const formData = await request.formData();
    const kind = formData.get('kind');
    if (kind !== 'product' && kind !== 'logo' && kind !== 'hero') return fail('Invalid image kind.');
    const file = formData.get('file');
    if (!(file instanceof File)) return fail('An image file is required.');
    const productId = String(formData.get('productId') ?? '');
    const field = String(formData.get('field') ?? '');
    if (kind === 'product' && !isUuid(productId)) return fail('Invalid product.');
    if ((kind === 'logo' || kind === 'hero') && field !== `${kind}_path`) return fail('Invalid branding field.');

    const limits = IMAGE_LIMITS[kind as ImageUploadKind];
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return fail('Only JPG, PNG, or WebP images are supported.');
    if (file.size > limits.maxBytes) return fail(`This image must be ${Math.round(limits.maxBytes / 1024 / 1024)}MB or smaller.`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const metadata = readImageMetadata(bytes, file.type);
    if (!metadata) return fail('The uploaded file is not a valid supported image.');
    if (metadata.width > limits.maxDimension || metadata.height > limits.maxDimension) return fail(`Image dimensions must be ${limits.maxDimension}px or smaller.`);

    const supabase = await createClient();
    const { data: business, error: businessError } = await supabase.from('businesses').select('lifecycle_status').eq('id', businessId).single();
    if (businessError) throw businessError;
    if (business.lifecycle_status !== 'setup' && business.lifecycle_status !== 'approved') return fail('This business is not currently editable.', 409);

    if (kind === 'product') {
      const { data: product, error } = await supabase.from('products').select('id').eq('id', productId).eq('business_id', businessId).is('deleted_at', null).single();
      if (error || !product) return fail('Product not found.', 404);
    }

    const extension = metadata.mimeType === 'image/png' ? 'png' : metadata.mimeType === 'image/jpeg' ? 'jpg' : 'webp';
    const id = crypto.randomUUID();
    const storagePath = kind === 'product'
      ? `businesses/${businessId}/products/${productId}/${id}.${extension}`
      : `businesses/${businessId}/branding/${kind}-${id}.${extension}`;
    const admin = createAdminClient();
    const { error: uploadError } = await admin.storage.from(MEDIA_BUCKET).upload(storagePath, bytes, { contentType: metadata.mimeType, upsert: false });
    if (uploadError) throw uploadError;

    let oldPath: string | null = null;
    try {
      if (kind === 'product') {
        const { error } = await supabase.from('product_images').insert({ business_id: businessId, product_id: productId, storage_path: storagePath, alt_text: String(formData.get('altText') ?? '').slice(0, 240), sort_order: 0, is_primary: false, byte_size: metadata.byteSize, mime_type: metadata.mimeType, width: metadata.width, height: metadata.height });
        if (error) throw error;
      } else {
        const currentQuery = field === 'logo_path'
          ? supabase.from('business_settings').select('logo_path, logo_bytes, logo_mime_type, logo_width, logo_height').eq('business_id', businessId).single()
          : supabase.from('business_settings').select('hero_image_path, hero_bytes, hero_mime_type, hero_width, hero_height').eq('business_id', businessId).single();
        const { data: current, error: currentError } = await currentQuery;
        if (currentError) throw currentError;
        oldPath = ((current as unknown as Record<string, string | null>)[field] ?? null);
        const prefix = kind === 'logo' ? 'logo' : 'hero';
        const { error } = await supabase.from('business_settings').update({ [field]: storagePath, [`${prefix}_bytes`]: metadata.byteSize, [`${prefix}_mime_type`]: metadata.mimeType, [`${prefix}_width`]: metadata.width, [`${prefix}_height`]: metadata.height }).eq('business_id', businessId);
        if (error) throw error;
      }
    } catch (error) {
      await admin.storage.from(MEDIA_BUCKET).remove([storagePath]);
      throw error;
    }

    if (oldPath && oldPath !== storagePath) await admin.storage.from(MEDIA_BUCKET).remove([oldPath]);
    return NextResponse.json({ success: true, storagePath, ...metadata });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to upload image.', 500);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await context.params;
  try {
    await requireBusinessAdmin(businessId);
    const body = await request.json() as { imageId?: string };
    if (!body.imageId || !isUuid(body.imageId)) return fail('Invalid image.');
    const supabase = await createClient();
    const { data: image, error: readError } = await supabase.from('product_images').select('id, storage_path').eq('id', body.imageId).eq('business_id', businessId).single();
    if (readError || !image) return fail('Image not found.', 404);
    const { error } = await supabase.from('product_images').delete().eq('id', image.id).eq('business_id', businessId);
    if (error) throw error;
    const cleanup = await createAdminClient().storage.from(MEDIA_BUCKET).remove([image.storage_path]);
    if (cleanup.error) return fail('Image record removed, but storage cleanup needs retry.', 500);
    return NextResponse.json({ success: true });
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unable to delete image.', 500);
  }
}
