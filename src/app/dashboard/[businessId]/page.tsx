import Link from 'next/link';
import { 
  CheckCircle2, 
  Circle, 
  ExternalLink, 
  ArrowRight, 
  Package, 
  FolderTree, 
  Settings, 
  ClipboardCheck,
  AlertCircle,
  Clock,
  ShieldAlert,
  Sparkles,
  Phone,
  Palette,
  Eye,
  type LucideIcon
} from 'lucide-react';
import { getBusinessWorkspace } from '@/lib/business-admin/repository';
import clsx from 'clsx';
import { perfSpan } from '@/lib/perf/server';

export default async function BusinessDashboardPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const { business, settings, storefront, categories, products, images, approvals } = await perfSpan('dashboard.page.data', () => getBusinessWorkspace(businessId));

  const visibleCategories = categories.filter((c) => c.is_visible);
  const activeProducts = products.filter((p) => !p.deleted_at);
  const visibleProducts = activeProducts.filter((p) => p.is_visible);

  // Setup readiness checklist items with direct links
  const checklist = [
    {
      id: 'identity',
      label: 'Business Identity & Description',
      done: Boolean(business.name && settings.description?.trim()),
      description: settings.description?.trim() ? 'Name and description configured' : 'Add a brief store description for shoppers',
      href: `/dashboard/${business.id}/settings`,
    },
    {
      id: 'logo',
      label: 'Branding & Store Logo',
      done: Boolean(settings.logo_path),
      description: settings.logo_path ? 'Store logo uploaded' : 'Upload your brand mark or logo image',
      href: `/dashboard/${business.id}/settings`,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Ordering Channel',
      done: Boolean(settings.whatsapp_number?.trim()),
      description: settings.whatsapp_number?.trim() ? `Channel active: ${settings.whatsapp_number}` : 'Required for customer order inquiries',
      href: `/dashboard/${business.id}/settings`,
    },
    {
      id: 'category',
      label: 'Visible Product Category',
      done: visibleCategories.length > 0,
      description: visibleCategories.length > 0 ? `${visibleCategories.length} category available` : 'Create at least one public category to group goods',
      href: `/dashboard/${business.id}/categories`,
    },
    {
      id: 'product',
      label: 'Visible Product in Catalog',
      done: visibleProducts.length > 0,
      description: visibleProducts.length > 0 ? `${visibleProducts.length} published products` : 'Add at least one product with a price and category',
      href: `/dashboard/${business.id}/products`,
    },
    {
      id: 'image',
      label: 'Product Photography',
      done: images.length > 0,
      description: images.length > 0 ? `${images.length} images attached` : 'Upload at least one clear product image',
      href: `/dashboard/${business.id}/products`,
    },
  ];

  const completedCount = checklist.filter((item) => item.done).length;
  const isReadyForApproval = completedCount === checklist.length;

  const latestApproval = approvals[0];
  const hasChangeRequest = business.lifecycle_status === 'setup' && Boolean(latestApproval?.change_request);

  const statusExplanations: Record<string, { title: string; desc: string; bannerClass: string; icon: LucideIcon }> = {
    setup: {
      title: hasChangeRequest ? 'Changes Requested by Platform Team' : 'Storefront in Setup',
      desc: hasChangeRequest
        ? 'Please review the change request notes below, make the necessary updates, and resubmit for approval.'
        : 'Your storefront is private while you curate products, configure contact details, and set up your brand.',
      bannerClass: hasChangeRequest ? 'border-amber-300 bg-amber-50/70 text-amber-950' : 'border-blue-200 bg-blue-50/50 text-blue-950',
      icon: hasChangeRequest ? AlertCircle : Sparkles,
    },
    pending_approval: {
      title: 'Pending Platform Review',
      desc: 'Your catalog submission is being reviewed by the STOREfront platform team. Your storefront remains private until approved.',
      bannerClass: 'border-amber-300 bg-amber-50/70 text-amber-950',
      icon: Clock,
    },
    approved: {
      title: 'Storefront Live & Public',
      desc: 'Your store is live! Customers can explore your catalog and send orders directly to your WhatsApp channel.',
      bannerClass: 'border-emerald-300 bg-emerald-50/60 text-emerald-950',
      icon: CheckCircle2,
    },
    suspended: {
      title: 'Storefront Suspended',
      desc: 'Your storefront is currently taken offline by platform intervention. Contact platform support for assistance.',
      bannerClass: 'border-rose-300 bg-rose-50/70 text-rose-950',
      icon: ShieldAlert,
    },
  };

  const statusInfo = statusExplanations[business.lifecycle_status] || statusExplanations.setup;

  return (
    <div className="space-y-6">
      {/* Top Welcome & Quick Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Business Workspace</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">{business.name}</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Public Path: <code>/{business.slug}</code> · Content Version: v{business.content_version}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href={`/dashboard/${business.id}/preview`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-semibold transition-colors"
          >
            <Eye className="size-3.5" />
            <span>Storefront Preview</span>
          </Link>
          {business.lifecycle_status === 'approved' && storefront?.publication_status === 'live' ? (
            <a
              href={`/${business.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-colors shadow-xs"
            >
              <span>View Public Store</span>
              <ExternalLink className="size-3.5" />
            </a>
          ) : (
            <div className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 text-xs font-medium">
              Storefront is Private
            </div>
          )}
        </div>
      </div>

      {/* Lifecycle Status Banner */}
      <div className={clsx('p-4 sm:p-5 rounded-xl border flex items-start gap-3.5 shadow-2xs', statusInfo.bannerClass)}>
        <statusInfo.icon className="size-5 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-sm leading-snug">{statusInfo.title}</h2>
          <p className="text-xs mt-1 leading-relaxed opacity-90">{statusInfo.desc}</p>
          
          {/* If change request note exists */}
          {hasChangeRequest && latestApproval?.change_request && (
            <div className="mt-3 p-3 bg-white/80 rounded-lg border border-amber-200/80 text-xs text-amber-900">
              <p className="font-semibold text-amber-950 mb-1">Platform Review Note:</p>
              <p className="leading-relaxed">{latestApproval.change_request}</p>
            </div>
          )}

          {/* Quick link to approval page */}
          <div className="mt-3 pt-2 border-t border-current/10">
            <Link
              href={`/dashboard/${business.id}/approval`}
              className="inline-flex items-center gap-1 text-xs font-bold underline hover:opacity-80"
            >
              {business.lifecycle_status === 'setup'
                ? 'Review Approval Readiness & Submission →'
                : 'View Approval Workflow Status →'}
            </Link>
          </div>
        </div>
      </div>

      {/* Catalog & Setup Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        <Link
          href={`/dashboard/${business.id}/products`}
          className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs hover:border-gray-900 transition-all group"
        >
          <div className="flex items-center justify-between text-gray-400 group-hover:text-gray-900 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Products</span>
            <Package className="size-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">{activeProducts.length}</span>
            <span className="text-[11px] text-gray-500 font-medium">({visibleProducts.length} visible)</span>
          </div>
        </Link>

        <Link
          href={`/dashboard/${business.id}/categories`}
          className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs hover:border-gray-900 transition-all group"
        >
          <div className="flex items-center justify-between text-gray-400 group-hover:text-gray-900 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Categories</span>
            <FolderTree className="size-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">{categories.length}</span>
            <span className="text-[11px] text-gray-500 font-medium">({visibleCategories.length} visible)</span>
          </div>
        </Link>

        <Link
          href={`/dashboard/${business.id}/settings`}
          className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs hover:border-gray-900 transition-all group"
        >
          <div className="flex items-center justify-between text-gray-400 group-hover:text-gray-900 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">WhatsApp</span>
            <Phone className="size-4" />
          </div>
          <p className="text-sm font-bold text-gray-900 mt-1 truncate">
            {settings.whatsapp_number ? settings.whatsapp_number : 'Not set'}
          </p>
        </Link>

        <Link
          href={`/dashboard/${business.id}/approval`}
          className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs hover:border-gray-900 transition-all group"
        >
          <div className="flex items-center justify-between text-gray-400 group-hover:text-gray-900 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Readiness</span>
            <ClipboardCheck className="size-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">{completedCount}/{checklist.length}</span>
            <span className={clsx(
              'text-[11px] font-semibold',
              isReadyForApproval ? 'text-emerald-600' : 'text-amber-600'
            )}>
              {isReadyForApproval ? 'Ready' : 'Incomplete'}
            </span>
          </div>
        </Link>
      </div>

      {/* Main Two Columns: Setup Readiness Checklist + Storefront Quick Links */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Setup Readiness Checklist (2 Columns) */}
        <section className="lg:col-span-2 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h2 className="font-bold text-sm text-gray-900">Setup & Readiness Checklist</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Complete these essentials before submitting your storefront for platform review.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
              {completedCount} of {checklist.length} complete
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {checklist.map((item) => (
              <div key={item.id} className="py-3.5 flex items-start justify-between gap-3 group">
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

          {/* Bottom Action */}
          <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500 text-center sm:text-left">
              {isReadyForApproval
                ? 'All prerequisites completed! You can now request platform authorization.'
                : 'Complete all checklist items above to enable submission for approval.'}
            </p>
            <Link
              href={`/dashboard/${business.id}/approval`}
              className={clsx(
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors',
                isReadyForApproval
                  ? 'bg-black text-white hover:bg-gray-800 shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <span>{isReadyForApproval ? 'Submit for Approval' : 'View Approval Status'}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>

        {/* Storefront Guidance & Shortcuts (1 Column) */}
        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="font-bold text-xs uppercase tracking-wider text-gray-500">Quick Actions</h2>
            <div className="space-y-2">
              <Link
                href={`/dashboard/${business.id}/products`}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-colors text-xs font-semibold text-gray-900"
              >
                <div className="flex items-center gap-2.5">
                  <Package className="size-4 text-gray-500" />
                  <span>Manage Products</span>
                </div>
                <ArrowRight className="size-3.5 text-gray-400" />
              </Link>

              <Link
                href={`/dashboard/${business.id}/categories`}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-colors text-xs font-semibold text-gray-900"
              >
                <div className="flex items-center gap-2.5">
                  <FolderTree className="size-4 text-gray-500" />
                  <span>Organize Categories</span>
                </div>
                <ArrowRight className="size-3.5 text-gray-400" />
              </Link>

              <Link
                href={`/dashboard/${business.id}/settings`}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-colors text-xs font-semibold text-gray-900"
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="size-4 text-gray-500" />
                  <span>Branding & Contact Settings</span>
                </div>
                <ArrowRight className="size-3.5 text-gray-400" />
              </Link>

              <Link
                href={`/dashboard/${business.id}/content`}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-colors text-xs font-semibold text-gray-900"
              >
                <div className="flex items-center gap-2.5">
                  <Palette className="size-4 text-gray-500" />
                  <span>Content & Design Layout</span>
                </div>
                <ArrowRight className="size-3.5 text-gray-400" />
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs space-y-2 text-xs text-gray-600">
            <h3 className="font-bold text-gray-900">Publication Rule</h3>
            <p className="leading-relaxed">
              When you edit an approved live store, your edits save safely. Storefront publication is verified by the platform owner to ensure customer quality.
            </p>
          </section>
        </div>

      </div>
    </div>
  );
}
