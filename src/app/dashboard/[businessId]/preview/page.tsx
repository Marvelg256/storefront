import { notFound } from 'next/navigation';
import { requireBusinessAdmin } from '@/lib/auth/authorization';
import { getStorefrontPreviewView } from '@/lib/business-admin/storefront-content-repository';
import { PreviewShell } from '@/components/business-admin/content/preview-shell';
import type { TemplateKey } from '@/types/templates';

interface PreviewPageProps {
  params: Promise<{ businessId: string }>;
}

export default async function BusinessPreviewPage({ params }: PreviewPageProps) {
  const { businessId } = await params;
  await requireBusinessAdmin(businessId);

  const previewData = await getStorefrontPreviewView(businessId);

  if (!previewData || !previewData.business) {
    notFound();
  }

  return (
    <PreviewShell
      businessId={businessId}
      businessName={previewData.business.name}
      slug={previewData.business.slug}
      templateKey={(previewData.templateKey || 'editorial') as TemplateKey}
      templateVersion={previewData.templateVersion || 1}
      lifecycleStatus={previewData.lifecycleStatus}
      view={previewData.view}
    />
  );
}
