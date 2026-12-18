import { canAssignSelfAsBusinessAdmin, canManageBusinessFromDashboard, getBusiness, getBusinessEvents, getBusinessInspection } from '@/lib/platform-data';
import { TopBar } from '@/components/platform-admin/top-bar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { 
  ChevronLeft, 
  Store, 
  Globe, 
  Activity, 
  User, 
  ShieldAlert, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle,
  ClipboardCheck,
  Clock,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import clsx from 'clsx';
import { LifecycleActions } from '@/components/platform-admin/lifecycle-actions';
import { SelfManageBusinessAction } from '@/components/platform-admin/self-manage-business-action';

interface BusinessDetailPageProps {
  params: Promise<{ businessId: string }>;
}

function first<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? val[0] ?? null : val;
}

interface SettingsData {
  description: string | null;
  logo_path: string | null;
  hero_image_path: string | null;
  whatsapp_number: string | null;
  phone: string | null;
  public_email: string | null;
}

interface CategoryData {
  id: string;
  name: string;
  is_visible: boolean;
}

interface ProductData {
  id: string;
  name: string;
  is_visible: boolean;
  deleted_at: string | null;
}

interface SubmissionData {
  id: string;
  status: string;
  content_version: number;
  submitted_at: string;
  change_request: string | null;
  review_notes: string | null;
}

interface BusinessInspectionData {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  lifecycle_status: string;
  content_version: number;
  business_settings: SettingsData | SettingsData[] | null;
  categories: CategoryData[] | null;
  products: ProductData[] | null;
  approval_submissions: SubmissionData[] | null;
}

export default async function BusinessDetailPage({ params }: BusinessDetailPageProps) {
  const { businessId } = await params;
  const business = await getBusiness(businessId);
  
  if (!business) {
    notFound();
  }

  const rawInspection = await getBusinessInspection(businessId);
  const canManage = await canManageBusinessFromDashboard(businessId);
  const canSelfManage = await canAssignSelfAsBusinessAdmin(businessId);
  const inspection = rawInspection as unknown as BusinessInspectionData | null;
  const businessEvents = await getBusinessEvents(business.id);

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700 ring-1 ring-gray-600/10',
    setup: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20',
    pending_approval: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
    approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
    suspended: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  };

  const statusLabels: Record<string, string> = {
    draft: 'Draft',
    setup: 'Setup',
    pending_approval: 'Pending Approval',
    approved: 'Live / Approved',
    suspended: 'Suspended',
  };

  const settingsObj = first<SettingsData>(inspection?.business_settings);
  const submissions = inspection?.approval_submissions || [];
  const pendingSubmission = submissions.find((s) => s.status === 'pending');

  const categories = inspection?.categories || [];
  const products = (inspection?.products || []).filter((p) => !p.deleted_at);
  const visibleProducts = products.filter((p) => p.is_visible);

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-gray-50/30">
      <TopBar pageTitle="Business Inspection" />
      
      <div className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-5xl mx-auto w-full space-y-6">
          
          {/* Header navigation and actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div className="flex items-center gap-3">
              <Link
                href="/platform/businesses"
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                aria-label="Back to businesses directory"
              >
                <ChevronLeft className="size-5" />
              </Link>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{business.name}</h1>
                  <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-semibold', statusColors[business.status])}>
                    {statusLabels[business.status] || business.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Store Slug: <code className="font-mono text-gray-700 font-semibold">/{business.slug}</code> · Content Version: <strong className="text-gray-900">v{inspection?.content_version ?? 1}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              {canSelfManage && <SelfManageBusinessAction businessId={business.id} />}
              {canManage && (
                <Link
                  href={`/dashboard/${business.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-black text-white text-xs font-semibold rounded-lg hover:bg-gray-800 transition-colors shadow-xs"
                >
                  <span>Open Business Setup</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              )}
              {business.status === 'pending_approval' && (
                <Link
                  href="/platform/approvals"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-900 text-white text-xs font-semibold rounded-lg hover:bg-amber-950 transition-colors shadow-xs"
                >
                  <ClipboardCheck className="size-4" />
                  <span>Review Approval</span>
                </Link>
              )}
              {business.storefrontAvailability && (
                <a
                  href={`/${business.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-lg text-xs font-semibold transition-colors border border-emerald-200"
                >
                  <span>Live Store</span>
                  <ExternalLink className="size-3.5" />
                </a>
              )}
              <LifecycleActions businessId={business.id} status={business.status} />
            </div>
          </div>

          {/* Pending Approval Priority Alert */}
          {business.status === 'pending_approval' && pendingSubmission && (
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-3">
                <Clock className="size-5 text-amber-700 shrink-0" />
                <div>
                  <p className="font-bold text-amber-950">Storefront Awaiting Platform Approval</p>
                  <p className="text-amber-800 text-xs mt-0.5">
                    Submitted for review at version <strong>v{pendingSubmission.content_version}</strong> on{' '}
                    {format(new Date(pendingSubmission.submitted_at), 'MMM d, yyyy · h:mm a')}.
                  </p>
                </div>
              </div>
              <Link
                href="/platform/approvals"
                className="px-3.5 py-1.5 bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold rounded-lg shrink-0 self-start sm:self-auto"
              >
                Go to Approval Queue →
              </Link>
            </div>
          )}

          {/* Suspended Alert Banner if Suspended */}
          {business.status === 'suspended' && (
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-950 flex items-center gap-3 text-xs sm:text-sm">
              <ShieldAlert className="size-5 text-rose-600 shrink-0" />
              <div>
                <p className="font-semibold">This business is currently Suspended</p>
                <p className="text-rose-800 text-xs mt-0.5">
                  The storefront is hidden from public access. The merchant cannot publish updates until the store is reactivated.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left 2 Columns: Identity, Readiness, Approval History */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Business Identity */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                  <Store className="size-4" /> Identity & Industry
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Business Name</span>
                    <p className="font-semibold text-gray-900 mt-0.5">{business.name}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Storefront Handle</span>
                    <p className="font-semibold text-gray-900 mt-0.5">/{business.slug}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Retail Sector</span>
                    <p className="font-semibold text-gray-900 mt-0.5">{business.industry}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Current Content Version</span>
                    <p className="font-semibold text-gray-900 mt-0.5">v{inspection?.content_version ?? 1}</p>
                  </div>
                </div>
              </section>

              {/* Storefront Setup Readiness Inspection */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Storefront Readiness & Catalog
                  </h2>
                  <span className="text-xs text-gray-400 font-medium">Live inspection</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p className="text-gray-500 text-[11px]">Categories</p>
                    <p className="text-base font-bold text-gray-900 mt-1">{categories.length}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {categories.filter((c) => c.is_visible).length} visible
                    </p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p className="text-gray-500 text-[11px]">Products</p>
                    <p className="text-base font-bold text-gray-900 mt-1">{products.length}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {visibleProducts.length} visible
                    </p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p className="text-gray-500 text-[11px]">WhatsApp Channel</p>
                    <div className="mt-1.5">
                      {settingsObj?.whatsapp_number ? (
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="size-3 text-emerald-600" /> Configured
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-amber-700 flex items-center gap-1">
                          <AlertCircle className="size-3 text-amber-600" /> Missing
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p className="text-gray-500 text-[11px]">Branding</p>
                    <p className="text-xs font-bold text-gray-900 mt-1.5">
                      {settingsObj?.logo_path ? 'Custom Logo' : 'Default Monogram'}
                    </p>
                  </div>
                </div>
              </section>

              {/* Approval Submissions & Review History */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                    <ClipboardCheck className="size-4" /> Approval & Review History
                  </h2>
                  <span className="text-xs text-gray-400 font-medium">
                    {submissions.length} submission{submissions.length === 1 ? '' : 's'}
                  </span>
                </div>

                {submissions.length === 0 ? (
                  <p className="text-xs text-gray-400 py-3">No approval submissions recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {submissions.slice(0, 3).map((sub) => {
                      const isPending = sub.status === 'pending';
                      const isApproved = sub.status === 'approved';
                      const isChanges = sub.status === 'changes_requested';

                      return (
                        <div key={sub.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={clsx(
                                'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                                isPending && 'bg-amber-100 text-amber-900',
                                isApproved && 'bg-emerald-100 text-emerald-800',
                                isChanges && 'bg-rose-100 text-rose-800'
                              )}>
                                {sub.status.replace('_', ' ')}
                              </span>
                              <span className="font-mono text-gray-600 font-semibold">
                                Content v{sub.content_version}
                              </span>
                            </div>
                            <span className="text-[11px] text-gray-400">
                              {format(new Date(sub.submitted_at), 'MMM d, yyyy · h:mm a')}
                            </span>
                          </div>

                          {/* If changes were requested, show the note */}
                          {sub.change_request && (
                            <div className="p-2.5 rounded-lg bg-white border border-gray-200 text-gray-800 text-xs">
                              <span className="font-bold text-[10px] text-gray-500 uppercase tracking-wider block mb-0.5">
                                Review Note:
                              </span>
                              <p className="italic">{sub.change_request}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Admin & Contact Details */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                  <User className="size-4" /> Merchant Administration
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Business Admin</span>
                    <p className="font-semibold text-gray-900 mt-0.5">{business.ownerName}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Public Contact Email</span>
                    <p className="font-semibold text-gray-900 mt-0.5">{settingsObj?.public_email || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">WhatsApp Number</span>
                    <p className="font-semibold text-gray-900 mt-0.5">{settingsObj?.whatsapp_number || 'None set'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Customer Phone</span>
                    <p className="font-semibold text-gray-900 mt-0.5">{settingsObj?.phone || 'None set'}</p>
                  </div>
                </div>
              </section>

            </div>

            {/* Right Column: Storefront Status & Audit Activity */}
            <div className="space-y-6">
              
              {/* Storefront Publication Panel */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                  <Globe className="size-4" /> Storefront Publication
                </h2>
                <div className="space-y-3.5 text-xs sm:text-sm">
                  <div>
                    <span className="text-xs text-gray-500 font-medium">Customer Availability</span>
                    <div className="mt-1 flex items-center gap-2">
                      <div className={clsx('size-2 rounded-full', business.storefrontAvailability ? 'bg-emerald-500' : 'bg-gray-300')} />
                      <span className="font-semibold text-gray-900">
                        {business.storefrontAvailability ? 'Live to Customers' : 'Private / Unpublished'}
                      </span>
                    </div>
                  </div>

                  {business.storefrontAvailability ? (
                    <div className="pt-2">
                      <a
                        href={`/${business.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors w-full justify-center shadow-xs"
                      >
                        <span>View Live Storefront</span>
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </div>
                  ) : (
                    <div className="pt-1">
                      <p className="text-[11px] text-gray-500 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                        Storefront <code>/{business.slug}</code> is private. Shoppers receive a 404 until the Platform Owner approves and publishes.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* Business-Specific Activity Audit Log */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sm:p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                  <Activity className="size-4" /> Platform Audit Trail
                </h2>
                {businessEvents.length === 0 ? (
                  <p className="text-xs text-gray-400 py-2">No platform audit events logged for this business.</p>
                ) : (
                  <ul className="space-y-3.5">
                    {businessEvents.map((event) => (
                      <li key={event.id} className="text-xs flex gap-2.5">
                        <div className="size-1.5 rounded-full bg-gray-400 mt-1.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 leading-snug break-words">{event.description}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            {format(new Date(event.createdAt), 'MMM d, yyyy · h:mm a')}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
