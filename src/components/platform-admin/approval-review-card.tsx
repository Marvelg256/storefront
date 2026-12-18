'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Check, 
  X, 
  AlertCircle, 
  CheckCircle2, 
  ExternalLink, 
  Clock, 
  Store, 
  MessageSquare, 
  FolderTree, 
  Package, 
  Camera, 
  Loader2,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { approveBusinessAction, requestChangesAction } from '@/app/platform/actions';
import type { DetailedPendingApproval } from '@/lib/platform-data';
import { format } from 'date-fns';
import clsx from 'clsx';

interface ApprovalReviewCardProps {
  approval: DetailedPendingApproval;
}

export function ApprovalReviewCard({ approval }: ApprovalReviewCardProps) {
  const [isApproving, setIsApproving] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [changeRequest, setChangeRequest] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resolvedStatus, setResolvedStatus] = useState<'approved' | 'changes_requested' | null>(null);

  async function handleConfirmApprove() {
    setIsApproving(true);
    setError(null);

    const result = await approveBusinessAction(approval.businessId, approval.id);
    setIsApproving(false);

    if (!result.success) {
      setError(result.error || 'Approval failed. Please check platform logs.');
      setShowApproveConfirm(false);
      return;
    }

    setShowApproveConfirm(false);
    setResolvedStatus('approved');
  }

  async function handleRequestChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!changeRequest.trim() || changeRequest.trim().length < 3) {
      setError('Please provide a specific review note (minimum 3 characters) explaining what the merchant needs to update.');
      return;
    }

    setIsRequesting(true);
    setError(null);

    const result = await requestChangesAction(approval.businessId, changeRequest, approval.id);
    setIsRequesting(false);

    if (!result.success) {
      setError(result.error || 'Failed to submit change request.');
      return;
    }

    setResolvedStatus('changes_requested');
  }

  // If approved in this session
  if (resolvedStatus === 'approved') {
    return (
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-4 animate-in fade-in duration-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-emerald-950">Storefront Approved & Published Live</h3>
            <p className="text-xs text-emerald-800 mt-0.5">
              <span className="font-semibold">{approval.businessName}</span> has been authorized and is now public at{' '}
              <code className="font-mono bg-emerald-100/70 px-1 py-0.5 rounded">/{approval.businessSlug}</code>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={`/${approval.businessSlug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="size-3.5" />
          </a>
          <Link
            href={`/platform/businesses/${approval.businessId}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-emerald-200 text-emerald-900 rounded-lg text-xs font-semibold hover:bg-emerald-50 transition-colors"
          >
            <span>Inspect in Console</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // If changes were requested in this session
  if (resolvedStatus === 'changes_requested') {
    return (
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-6 sm:p-8 space-y-4 animate-in fade-in duration-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <AlertCircle className="size-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-amber-950">Changes Requested for {approval.businessName}</h3>
            <p className="text-xs text-amber-800 mt-0.5">
              The business has been returned to <span className="font-semibold">Setup</span> status.
              The merchant received your review note and an in-app alert.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-amber-200/80 text-xs text-amber-950 space-y-1">
          <span className="font-bold text-[11px] uppercase tracking-wider text-amber-800">Sent Review Note:</span>
          <p className="italic">{changeRequest}</p>
        </div>

        <div className="pt-1">
          <Link
            href={`/platform/businesses/${approval.businessId}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-900 hover:bg-amber-950 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
          >
            <span>View Business Inspection</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = approval.submittedAt
    ? format(new Date(approval.submittedAt), 'MMM d, yyyy · h:mm a')
    : 'Recently';

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden flex flex-col xl:flex-row divide-y xl:divide-y-0 xl:divide-x divide-gray-100">
      
      {/* Main Review Inspection Pane */}
      <div className="flex-1 p-6 sm:p-7 space-y-6">
        
        {/* Top Header: Identity, Slug, Submission Version */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-gray-100">
          <div className="flex items-start gap-3.5">
            <div className="size-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-base border border-amber-200/60 shrink-0">
              <Store className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">{approval.businessName}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                  Pending Review
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Path: <code className="font-mono text-gray-700 font-semibold">/{approval.businessSlug}</code> · Sector: {approval.industry}
              </p>
              <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
                <Clock className="size-3.5 text-gray-400" />
                <span>Submitted {formattedDate}</span>
                <span>·</span>
                <span>Admin: <strong className="text-gray-700">{approval.adminName}</strong></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-gray-100 text-gray-700">
              Submission v{approval.submissionVersion}
            </span>
            <Link
              href={`/platform/businesses/${approval.businessId}`}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Inspect complete business details"
            >
              <span>Full Details</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* Stale Submission Warning (Version Mismatch) */}
        {!approval.isVersionCurrent && (
          <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <AlertCircle className="size-4 text-amber-600 shrink-0" />
              <span>Stale Submission (Content Version Mismatch)</span>
            </div>
            <p className="text-amber-900/90 leading-relaxed pl-5">
              The merchant made catalog edits after submitting this request (Submitted version: <strong>v{approval.submissionVersion}</strong>, Current store version: <strong>v{approval.currentContentVersion}</strong>).
              Approval is safely blocked by database integrity rules. Please request changes or ask the merchant to submit the latest version.
            </p>
          </div>
        )}

        {/* Storefront Readiness Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Storefront Setup Readiness</h4>
            <span className={clsx(
              'px-2 py-0.5 rounded-full text-[10px] font-bold',
              approval.isSetupComplete ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            )}>
              {approval.isSetupComplete ? 'Setup Complete' : 'Incomplete Requirements'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* WhatsApp Channel */}
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                <MessageSquare className="size-3.5" />
                <span>WhatsApp</span>
              </div>
              <p className="text-xs font-bold text-gray-900 truncate">
                {approval.whatsappNumber ? approval.whatsappNumber : (
                  <span className="text-amber-700 font-normal">Not configured</span>
                )}
              </p>
            </div>

            {/* Categories */}
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                <FolderTree className="size-3.5" />
                <span>Categories</span>
              </div>
              <p className="text-xs font-bold text-gray-900">
                {approval.categoryCount} created <span className="text-[11px] font-normal text-gray-500">({approval.visibleCategoryCount} visible)</span>
              </p>
            </div>

            {/* Products */}
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                <Package className="size-3.5" />
                <span>Catalog Items</span>
              </div>
              <p className="text-xs font-bold text-gray-900">
                {approval.productCount} items <span className="text-[11px] font-normal text-gray-500">({approval.visibleProductCount} visible)</span>
              </p>
            </div>

            {/* Media & Branding */}
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                <Camera className="size-3.5" />
                <span>Photos & Assets</span>
              </div>
              <p className="text-xs font-bold text-gray-900">
                {approval.imageCount} photos <span className="text-[11px] font-normal text-gray-500">({approval.hasLogo ? 'logo set' : 'default logo'})</span>
              </p>
            </div>
          </div>
        </div>

        {/* Global Error Alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center justify-between gap-3 animate-in fade-in duration-100">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-gray-400 hover:text-gray-600">
              <X className="size-4" />
            </button>
          </div>
        )}

      </div>

      {/* Decision Action Console */}
      <div className="w-full xl:w-84 bg-gray-50/60 p-6 sm:p-7 flex flex-col justify-between gap-6 shrink-0">
        
        {/* Approve & Publish Section */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
            Platform Decision
          </span>

          <button
            onClick={() => setShowApproveConfirm(true)}
            disabled={isApproving || isRequesting || !approval.isVersionCurrent}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50 shadow-xs"
          >
            {isApproving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Publishing Storefront…</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-4" />
                <span>Approve & Publish</span>
              </>
            )}
          </button>
          <p className="text-[11px] text-gray-500 leading-snug">
            Approving authorizes publication and immediately makes <code className="font-mono text-gray-700">/{approval.businessSlug}</code> live to the public.
          </p>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200/80" />

        {/* Request Changes Form */}
        <form onSubmit={handleRequestChanges} className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-gray-700">
                Request Changes
              </label>
              <span className="text-[10px] text-gray-400">Required note</span>
            </div>
            <textarea
              rows={3}
              value={changeRequest}
              onChange={(e) => setChangeRequest(e.target.value)}
              placeholder="e.g. Please add at least one clear product image and configure your WhatsApp number."
              className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black"
            />
            <p className="text-[10px] text-gray-400 mt-1 leading-tight">
              This note is displayed to the Business Admin on their dashboard.
            </p>
          </div>

          <button
            type="submit"
            disabled={isApproving || isRequesting || changeRequest.trim().length < 3}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50 shadow-2xs"
          >
            {isRequesting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Sending Request…</span>
              </>
            ) : (
              <>
                <X className="size-3.5 text-gray-500" />
                <span>Request Changes</span>
              </>
            )}
          </button>
        </form>

      </div>

      {/* Confirmation Modal for Live Publication */}
      {showApproveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="size-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-gray-900">Authorize Live Storefront?</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Approving will immediately publish <span className="font-semibold text-gray-900">&ldquo;{approval.businessName}&rdquo;</span> to the public at{' '}
                  <code className="font-mono text-gray-800 bg-gray-100 px-1 py-0.5 rounded">/{approval.businessSlug}</code> with content version <strong>v{approval.submissionVersion}</strong>.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-600 space-y-1">
              <p className="font-semibold text-gray-800">Operational Verification Checklist:</p>
              <ul className="list-disc pl-4 space-y-0.5 text-gray-500">
                <li>Catalog: {approval.productCount} items ({approval.visibleProductCount} visible)</li>
                <li>WhatsApp channel: {approval.whatsappNumber || 'None'}</li>
                <li>Tenant Isolation & RLS: Enforced</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                disabled={isApproving}
                onClick={() => setShowApproveConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isApproving}
                onClick={handleConfirmApprove}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 shadow-xs"
              >
                {isApproving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Publishing…</span>
                  </>
                ) : (
                  <span>Confirm & Publish Storefront</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
