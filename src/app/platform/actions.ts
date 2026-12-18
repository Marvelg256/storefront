'use server';

import { revalidatePath } from 'next/cache';
import { requirePlatformOwner } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { provisionBusiness } from '@/lib/provisioning/businesses';
import type { CreateBusinessInput, CreateBusinessResult } from '@/types/provisioning';

export async function approveBusinessAction(id: string, submissionId?: string) {
  try {
    await requirePlatformOwner('/platform/approvals');
    const supabase = await createClient();
    
    let targetSubmissionId = submissionId;
    if (!targetSubmissionId) {
      const { data: submission, error: lookupError } = await supabase
        .from('approval_submissions')
        .select('id')
        .eq('business_id', id)
        .eq('status', 'pending')
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (lookupError || !submission) {
        return { success: false, error: 'No pending approval submission found for this business.' };
      }
      targetSubmissionId = submission.id;
    }

    const { error } = await supabase.rpc('approve_business_submission', { p_submission_id: targetSubmissionId });
    if (error) {
      if (error.message.includes('content changed after submission')) {
        return { 
          success: false, 
          error: 'The business content was modified after this submission was created. This submission is stale; please request a new submission.' 
        };
      }
      if (error.message.includes('no longer pending')) {
        return { success: false, error: 'This approval submission is no longer pending or has already been reviewed.' };
      }
      return { success: false, error: error.message || 'Approval operation failed.' };
    }

    revalidatePath('/platform');
    revalidatePath('/platform/businesses');
    revalidatePath('/platform/approvals');
    revalidatePath(`/platform/businesses/${id}`);
    revalidatePath('/');
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unable to complete approval.' };
  }
}

export async function requestChangesAction(id: string, changeRequest: string, submissionId?: string) {
  try {
    await requirePlatformOwner('/platform/approvals');
    const cleanNote = changeRequest.trim();
    if (cleanNote.length < 3) {
      return { success: false, error: 'Please provide a specific review note (minimum 3 characters).' };
    }

    const supabase = await createClient();
    let targetSubmissionId = submissionId;
    if (!targetSubmissionId) {
      const { data: submission, error: lookupError } = await supabase
        .from('approval_submissions')
        .select('id')
        .eq('business_id', id)
        .eq('status', 'pending')
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (lookupError || !submission) {
        return { success: false, error: 'No pending approval submission found for this business.' };
      }
      targetSubmissionId = submission.id;
    }

    const { error } = await supabase.rpc('request_business_changes', { 
      p_submission_id: targetSubmissionId, 
      p_change_request: cleanNote 
    });
    if (error) {
      if (error.message.includes('no longer pending')) {
        return { success: false, error: 'This approval submission is no longer pending or has already been reviewed.' };
      }
      return { success: false, error: error.message || 'Request changes operation failed.' };
    }

    revalidatePath('/platform');
    revalidatePath('/platform/businesses');
    revalidatePath('/platform/approvals');
    revalidatePath(`/platform/businesses/${id}`);
    revalidatePath('/');
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unable to request changes.' };
  }
}

export async function suspendBusinessAction(id: string, reason: string) {
  await requirePlatformOwner(`/platform/businesses/${id}`); const { error } = await (await createClient()).rpc('suspend_business', { p_business_id: id, p_reason: reason }); if (error) return { success: false, error: error.message }; revalidatePath('/platform'); revalidatePath('/platform/businesses'); revalidatePath(`/platform/businesses/${id}`); revalidatePath('/'); return { success: true };
}

export async function reactivateBusinessAction(id: string) {
  await requirePlatformOwner(`/platform/businesses/${id}`); const { error } = await (await createClient()).rpc('reactivate_business', { p_business_id: id }); if (error) return { success: false, error: error.message }; revalidatePath('/platform'); revalidatePath('/platform/businesses'); revalidatePath(`/platform/businesses/${id}`); revalidatePath('/'); return { success: true };
}

export async function createBusinessAction(data: CreateBusinessInput): Promise<CreateBusinessResult> {
  await requirePlatformOwner('/platform/businesses');
  try {
    const result = await provisionBusiness(data);
    revalidatePath('/platform');
    revalidatePath('/platform/businesses');
    return result;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unable to provision the business.',
    };
  }
}

export async function assignSelfAsBusinessAdminAction(businessId: string) {
  try {
    await requirePlatformOwner(`/platform/businesses/${businessId}`);
    const { error } = await (await createClient()).rpc('assign_self_as_business_admin', {
      p_business_id: businessId,
    });

    if (error) return { success: false, error: error.message || 'Unable to enable business management.' };

    revalidatePath('/platform');
    revalidatePath('/platform/businesses');
    revalidatePath(`/platform/businesses/${businessId}`);
    revalidatePath('/dashboard');
    revalidatePath(`/dashboard/${businessId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unable to enable business management.' };
  }
}

export async function markNotificationsReadAction() {
  await requirePlatformOwner('/platform/notifications');
  const { user } = await requirePlatformOwner('/platform/notifications');
  const { error } = await (await createClient()).from('notifications').update({ read_at: new Date().toISOString() }).eq('recipient_user_id', user.id).is('read_at', null);
  if (error) throw new Error(error.message);
  revalidatePath('/platform');
  revalidatePath('/platform/notifications');
}
