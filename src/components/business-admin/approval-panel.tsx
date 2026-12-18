'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  ShieldAlert, 
  Send, 
  ExternalLink
} from 'lucide-react';
import { submitApprovalAction } from '@/app/dashboard/[businessId]/actions';
import type { ApprovalRecord } from '@/lib/business-admin/repository';
import clsx from 'clsx';
import { format } from 'date-fns';

interface ApprovalPanelProps {
  businessId: string;
  slug: string;
  lifecycle: string;
  isReady: boolean;
  checklist: Array<{
    id: string;
    label: string;
    done: boolean;
    description: string;
    href: string;
  }>;
  approvals: ApprovalRecord[];
}

export function ApprovalPanel({
  businessId,
  slug,
  lifecycle,
  isReady,
  checklist,
  approvals,
}: ApprovalPanelProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const latestApproval = approvals[0];
  const completedCount = checklist.filter((item) => item.done).length;

  async function handleSubmit() {
    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    const result = await submitApprovalAction(businessId);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error);
      return;
    }

    setSuccessMessage('Storefront submitted for approval. The platform owner has been notified.');
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Top Banner based on lifecycle state */}
      {lifecycle === 'pending_approval' && (
        <div className="p-5 rounded-xl border border-amber-300 bg-amber-50/80 text-amber-950 flex items-start gap-3.5 shadow-2xs">
          <Clock className="size-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold text-sm">Pending Platform Review</h2>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              Your storefront catalog has been submitted and is currently awaiting verification by the STOREfront platform owner.
            </p>
            <p className="text-[11px] text-amber-800 font-medium pt-1">
              Note: The storefront is private and cannot be seen by shoppers until approved.
            </p>
          </div>
        </div>
      )}

      {lifecycle === 'approved' && (
        <div className="p-5 rounded-xl border border-emerald-300 bg-emerald-50/70 text-emerald-950 flex items-start justify-between gap-4 shadow-2xs">
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm">Storefront Live & Verified</h2>
              <p className="text-xs text-emerald-900/90 leading-relaxed">
                Your storefront is officially published and live to customers worldwide! Customers can browse your products and send orders to your WhatsApp channel.
              </p>
            </div>
          </div>
          <a
            href={`/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold shrink-0 transition-colors"
          >
            <span>Open Store</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      )}

      {lifecycle === 'suspended' && (
        <div className="p-5 rounded-xl border border-rose-300 bg-rose-50/80 text-rose-950 flex items-start gap-3.5 shadow-2xs">
          <ShieldAlert className="size-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold text-sm">Storefront Suspended</h2>
            <p className="text-xs text-rose-900/90 leading-relaxed">
              This business is currently suspended by platform intervention. Your public storefront is hidden, and approval submissions are disabled until reactivated by the platform owner.
            </p>
          </div>
        </div>
      )}

      {/* Changes Requested Banner */}
      {lifecycle === 'setup' && latestApproval?.change_request && (
        <div className="p-5 rounded-xl border border-amber-300 bg-amber-50/80 text-amber-950 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-5 text-amber-700 shrink-0" />
            <h2 className="font-bold text-sm">Platform Owner Requested Changes</h2>
          </div>
          <p className="text-xs text-amber-900/90 leading-relaxed">
            The platform team reviewed your catalog and requested the following modifications before your storefront can go live:
          </p>
          <div className="p-3 bg-white rounded-lg border border-amber-200 text-xs font-medium text-amber-950 mt-2">
            {latestApproval.change_request}
          </div>
          <p className="text-[11px] text-amber-800 pt-1">
            Review the checklist below, make the updates, and click &quot;Submit for Approval&quot; when ready.
          </p>
        </div>
      )}

      {/* Messages */}
      {errorMessage && (
        <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="size-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Setup Readiness Checklist Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-base text-gray-900">Required Setup Checklist</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              All 6 requirements must be satisfied before your storefront can be submitted for review.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
            {completedCount} of {checklist.length} satisfied
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {checklist.map((item) => (
            <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 shrink-0">
                  {item.done ? (
                    <CheckCircle2 className="size-5 text-emerald-500" />
                  ) : (
                    <Circle className="size-5 text-gray-300" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className={clsx('text-xs sm:text-sm font-semibold', item.done ? 'text-gray-900' : 'text-gray-700')}>
                    {item.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                </div>
              </div>

              <Link
                href={item.href}
                className={clsx(
                  'text-xs font-semibold shrink-0 px-2.5 py-1 rounded-md transition-colors',
                  item.done
                    ? 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                    : 'text-black bg-gray-100 hover:bg-gray-200'
                )}
              >
                {item.done ? 'Edit' : 'Configure →'}
              </Link>
            </div>
          ))}
        </div>

        {/* Submission Action Area */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-500 text-center sm:text-left">
            {lifecycle === 'setup' && (
              isReady
                ? 'Ready for platform review! Click submit to notify the platform owner.'
                : 'Complete all required items above to unlock submission.'
            )}
            {lifecycle === 'pending_approval' && 'Submission received. We will update you as soon as your store is reviewed.'}
            {lifecycle === 'approved' && 'Your store is live. If you make catalog changes, you can request re-review at any time.'}
          </div>

          {lifecycle === 'setup' && (
            <button
              onClick={handleSubmit}
              disabled={!isReady || isSubmitting}
              className={clsx(
                'inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shrink-0',
                isReady
                  ? 'bg-black hover:bg-gray-800 text-white shadow-xs cursor-pointer'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              )}
            >
              <Send className="size-3.5" />
              <span>{isSubmitting ? 'Submitting…' : 'Submit for Approval'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Approval History / Audit Log Card */}
      {approvals.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6 space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">Submission History</h3>
          <div className="divide-y divide-gray-100">
            {approvals.map((app) => (
              <div key={app.id} className="py-3 text-xs flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">Submission v{app.content_version}</span>
                    <span className={clsx(
                      'px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize',
                      app.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : (app.status === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800')
                    )}>
                      {app.status}
                    </span>
                  </div>
                  {app.change_request && (
                    <p className="text-gray-600 mt-1 bg-gray-50 p-2 rounded border border-gray-100">
                      Note: {app.change_request}
                    </p>
                  )}
                </div>
                <span className="text-[11px] text-gray-400 whitespace-nowrap">
                  {format(new Date(app.submitted_at), 'MMM d, yyyy')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
