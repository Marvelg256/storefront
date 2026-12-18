'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth/authorization';

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function acceptInvitationAction(formData: FormData) {
  const businessId = String(formData.get('business_id') || '');
  await requireUser('/auth/accept');

  if (!isUuid(businessId)) {
    redirect('/forbidden?reason=invitation');
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('accept_business_membership', {
    p_business_id: businessId,
  });

  if (error || !data?.accepted) {
    redirect('/forbidden?reason=invitation');
  }

  redirect(`/dashboard/${businessId}`);
}
