'use server';

import { revalidatePath } from 'next/cache';
import { requireBusinessAdmin } from '@/lib/auth/authorization';
import { saveStorefrontDraftContent, getStorefrontContent } from '@/lib/business-admin/storefront-content-repository';
import type { StorefrontContentDocument, OnboardingAnswers } from '@/types/storefront-content';
import type { TemplateKey } from '@/types/templates';

export async function saveDraftContentAction(
  businessId: string,
  draftContent: StorefrontContentDocument,
  onboardingAnswers?: OnboardingAnswers
) {
  try {
    await requireBusinessAdmin(businessId);
    await saveStorefrontDraftContent(
      businessId,
      draftContent,
      onboardingAnswers as Record<string, unknown> | undefined
    );
    revalidatePath(`/dashboard/${businessId}`);
    revalidatePath(`/dashboard/${businessId}/content`);
    revalidatePath(`/dashboard/${businessId}/preview`);
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to save draft content';
    return { success: false, error: message };
  }
}

export async function saveTemplateChoiceAction(businessId: string, templateKey: TemplateKey) {
  try {
    await requireBusinessAdmin(businessId);
    const existing = await getStorefrontContent(businessId);
    const currentDraft = (existing.draft_content ?? {}) as StorefrontContentDocument;
    const updatedDraft: StorefrontContentDocument = {
      ...currentDraft,
      templateKey,
      templateVersion: 1,
    };
    await saveStorefrontDraftContent(businessId, updatedDraft);
    revalidatePath(`/dashboard/${businessId}`);
    revalidatePath(`/dashboard/${businessId}/content`);
    revalidatePath(`/dashboard/${businessId}/preview`);
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to update template selection';
    return { success: false, error: message };
  }
}
