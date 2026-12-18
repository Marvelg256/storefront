import { getDetailedPendingApprovals } from '@/lib/platform-data';
import { TopBar } from '@/components/platform-admin/top-bar';
import { ApprovalReviewCard } from '@/components/platform-admin/approval-review-card';
import { ClipboardCheck } from 'lucide-react';
import { perfSpan } from '@/lib/perf/server';

export default async function ApprovalsPage() {
  const pendingApprovals = await perfSpan('platform.approvals.page.data', getDetailedPendingApprovals);

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-gray-50/30">
      <TopBar pageTitle="Approval Queue" />
      
      <div className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-5xl mx-auto w-full space-y-6">
          
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-gray-200 shadow-xs">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="size-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200/60">
                <ClipboardCheck className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold text-gray-900">
                    Storefront Approval Queue
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                    {pendingApprovals.length} pending
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  Review submitted merchant catalog configurations, verify readiness criteria, and authorize public publication.
                </p>
              </div>
            </div>
          </div>

          {/* Submissions List or Empty State */}
          <div className="space-y-6">
            {pendingApprovals.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-gray-200 rounded-2xl shadow-xs space-y-3">
                <div className="size-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-400">
                  <ClipboardCheck className="size-6" />
                </div>
                <div className="max-w-sm mx-auto space-y-1">
                  <h2 className="text-sm font-bold text-gray-900">All submissions reviewed</h2>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    There are no stores waiting for platform authorization. When merchants submit their stores for review, they will appear here.
                  </p>
                </div>
              </div>
            ) : (
              pendingApprovals.map((approval) => (
                <ApprovalReviewCard key={approval.id} approval={approval} />
              ))
            )}
          </div>

        </div>
      </div>
    </main>
  );
}
