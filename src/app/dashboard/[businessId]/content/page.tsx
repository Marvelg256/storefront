import { notFound } from 'next/navigation';
import { requireBusinessAdmin } from '@/lib/auth/authorization';
import { getBusinessWorkspace } from '@/lib/business-admin/repository';
import { getStorefrontContent } from '@/lib/business-admin/storefront-content-repository';
import { StorefrontContentEditor } from '@/components/business-admin/content/storefront-content-editor';
import type { StorefrontContentDocument, OnboardingAnswers } from '@/types/storefront-content';

interface ContentPageProps {
  params: Promise<{ businessId: string }>;
}

export default async function BusinessContentPage({ params }: ContentPageProps) {
  const { businessId } = await params;
  await requireBusinessAdmin(businessId);

  const [workspace, contentRecord] = await Promise.all([
    getBusinessWorkspace(businessId),
    getStorefrontContent(businessId),
  ]);

  if (!workspace || !workspace.business) {
    notFound();
  }

  const latestApproval = workspace.approvals[0];

  return (
    <StorefrontContentEditor
      businessId={businessId}
      businessName={workspace.business.name}
      industry={workspace.business.industry}
      tagline={workspace.settings.tagline}
      description={workspace.settings.description}
      initialDraft={(contentRecord.draft_content ?? {}) as StorefrontContentDocument}
      initialAnswers={(contentRecord.onboarding_answers ?? {}) as OnboardingAnswers}
      categories={workspace.categories}
      products={workspace.products.filter((p) => !p.deleted_at)}
      lifecycleStatus={workspace.business.lifecycle_status}
      changeRequest={latestApproval?.change_request ?? undefined}
    />
  );
}
