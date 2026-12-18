import Link from 'next/link';
import { redirect } from 'next/navigation';
import { listAuthorizedBusinesses } from '@/lib/business-admin/repository';
import { ArrowRight, Building2 } from 'lucide-react';
import { LogoutForm } from '@/components/auth/logout-form';
import clsx from 'clsx';

export default async function DashboardPage() {
  const businesses = await listAuthorizedBusinesses();

  // If merchant has exactly one business, route directly to its workspace
  if (businesses.length === 1) {
    redirect(`/dashboard/${businesses[0].id}`);
  }

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700 ring-1 ring-gray-600/10',
    setup: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20',
    pending_approval: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
    approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
    suspended: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  };

  const statusLabels: Record<string, string> = {
    draft: 'Draft',
    setup: 'In Setup',
    pending_approval: 'Pending Review',
    approved: 'Live Store',
    suspended: 'Suspended',
  };

  return (
    <main className="min-h-screen bg-gray-50/50 px-4 sm:px-6 py-12 sm:py-16 text-gray-900 font-sans">
      <div className="mx-auto max-w-4xl space-y-8">
        
        {/* Header with platform brand and logout */}
        <div className="flex items-center justify-between pb-6 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="size-8 bg-black rounded-lg flex items-center justify-center text-white font-bold text-sm">
              S
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-gray-900 block leading-tight">STOREfront</span>
              <span className="text-[11px] text-gray-500 font-medium">Business Admin Workspaces</span>
            </div>
          </div>
          <LogoutForm />
        </div>

        {businesses.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 sm:p-12 text-center shadow-xs">
            <div className="mx-auto size-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 mb-4">
              <Building2 className="size-6 text-gray-400" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">No Active Business Workspaces</h1>
            <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
              Your account is authenticated, but you do not currently have active Business Admin membership on any storefront.
            </p>
            <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs text-left max-w-lg mx-auto text-gray-600 space-y-2">
              <p className="font-semibold text-gray-800">What should you do next?</p>
              <ul className="list-disc list-inside space-y-1 text-gray-500">
                <li>If you received an invitation email, click the acceptance link in the invitation to activate your membership.</li>
                <li>If you are expecting access to a new store, ask the Platform Owner to provision your business and confirm your email.</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Merchant Directory</p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">Select a Storefront Workspace</h1>
              <p className="mt-1 text-sm text-gray-500">
                You have active administration access to {businesses.length} businesses. Select a store to manage products, categories, settings, or submit for approval.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {businesses.map((business) => (
                <Link
                  key={business.id}
                  href={`/dashboard/${business.id}`}
                  className="group rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs hover:border-gray-900 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h2 className="font-bold text-base text-gray-900 group-hover:text-black transition-colors truncate">
                        {business.name}
                      </h2>
                      <span className={clsx('px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0', statusColors[business.lifecycle_status] || 'bg-gray-100 text-gray-700')}>
                        {statusLabels[business.lifecycle_status] || business.lifecycle_status}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 mb-4">
                      Path: <code>/{business.slug}</code> · {business.industry || 'General Retail'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs font-semibold text-gray-700 group-hover:text-black">
                    <span>Enter Workspace</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
