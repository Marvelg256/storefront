import { acceptInvitationAction } from './actions';
import { requireUser } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';

export default async function AcceptInvitationPage() {
  await requireUser('/auth/accept');
  const supabase = await createClient();
  const { data: invitations, error } = await supabase.rpc('get_my_pending_business_invitations');

  if (error) {
    throw new Error(`Unable to load invitations: ${error.message}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAFAF8] px-6 py-12 dark:bg-neutral-950">
      <section className="w-full max-w-lg rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">Business invitations</p>
        <h1 className="mt-3 text-2xl font-bold text-neutral-900 dark:text-white">Choose a workspace</h1>
        <p className="mt-2 text-sm text-neutral-500">Accept an invitation to become a Business Admin.</p>

        {!invitations?.length ? (
          <p className="mt-8 rounded-md bg-neutral-50 p-4 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">There are no pending business invitations for this account.</p>
        ) : (
          <div className="mt-8 space-y-3">
            {invitations.map((invitation: { business_id: string; business_name: string; business_slug: string }) => (
              <form key={invitation.business_id} action={acceptInvitationAction} className="flex items-center justify-between gap-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-700">
                <div>
                  <p className="font-semibold text-neutral-900 dark:text-white">{invitation.business_name}</p>
                  <p className="text-xs text-neutral-500">/{invitation.business_slug}</p>
                </div>
                <input type="hidden" name="business_id" value={invitation.business_id} />
                <button type="submit" className="rounded-md bg-neutral-900 px-3 py-2 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900">Accept</button>
              </form>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
