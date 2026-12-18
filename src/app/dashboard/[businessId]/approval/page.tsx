import { getBusinessWorkspace } from '@/lib/business-admin/repository';
import { ApprovalPanel } from '@/components/business-admin/approval-panel';

export default async function ApprovalPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const { business, settings, categories, products, images, approvals } = await getBusinessWorkspace(businessId);

  const visibleCategories = categories.filter((c) => c.is_visible);
  const activeProducts = products.filter((p) => !p.deleted_at);
  const visibleProducts = activeProducts.filter((p) => p.is_visible);

  const checklist = [
    {
      id: 'identity',
      label: 'Business Identity & Description',
      done: Boolean(business.name && settings.description?.trim()),
      description: settings.description?.trim() ? 'Name and description configured' : 'Add a brief store description for shoppers',
      href: `/dashboard/${business.id}/settings`,
    },
    {
      id: 'logo',
      label: 'Branding & Store Logo',
      done: Boolean(settings.logo_path),
      description: settings.logo_path ? 'Store logo uploaded' : 'Upload your brand mark or logo image',
      href: `/dashboard/${business.id}/settings`,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Ordering Channel',
      done: Boolean(settings.whatsapp_number?.trim()),
      description: settings.whatsapp_number?.trim() ? `Channel active: ${settings.whatsapp_number}` : 'Required for customer order inquiries',
      href: `/dashboard/${business.id}/settings`,
    },
    {
      id: 'category',
      label: 'Visible Product Category',
      done: visibleCategories.length > 0,
      description: visibleCategories.length > 0 ? `${visibleCategories.length} category available` : 'Create at least one public category to group goods',
      href: `/dashboard/${business.id}/categories`,
    },
    {
      id: 'product',
      label: 'Visible Product in Catalog',
      done: visibleProducts.length > 0,
      description: visibleProducts.length > 0 ? `${visibleProducts.length} published products` : 'Add at least one product with a price and category',
      href: `/dashboard/${business.id}/products`,
    },
    {
      id: 'image',
      label: 'Product Photography',
      done: images.length > 0,
      description: images.length > 0 ? `${images.length} images attached` : 'Upload at least one clear product image',
      href: `/dashboard/${business.id}/products`,
    },
  ];

  const isReady = checklist.every((item) => item.done);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Platform Approval & Go-Live</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          A submission requests review from the STOREfront platform team. It ensures catalog quality before your store becomes public.
        </p>
      </div>

      <ApprovalPanel
        businessId={businessId}
        slug={business.slug}
        lifecycle={business.lifecycle_status}
        isReady={isReady}
        checklist={checklist}
        approvals={approvals}
      />
    </div>
  );
}
