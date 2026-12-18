'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  Settings, 
  ClipboardCheck, 
  ExternalLink, 
  Menu, 
  X, 
  ChevronDown, 
  Bell, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Building2, 
  Palette,
  ArrowLeft,
  type LucideIcon 
} from 'lucide-react';
import { LogoutForm } from '@/components/auth/logout-form';
import type { BusinessSummary, AdminNotificationRecord } from '@/lib/business-admin/repository';
import { markBusinessNotificationsReadAction } from '@/app/dashboard/[businessId]/actions';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

interface DashboardShellProps {
  business: BusinessSummary;
  businesses: BusinessSummary[];
  userEmail: string;
  displayName: string;
  isPlatformOwner: boolean;
  notifications: AdminNotificationRecord[];
  children: React.ReactNode;
}

export function DashboardShell({
  business,
  businesses,
  userEmail,
  displayName,
  isPlatformOwner,
  notifications: initialNotifications,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [markingRead, setMarkingRead] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  async function handleMarkAllRead() {
    setMarkingRead(true);
    await markBusinessNotificationsReadAction(business.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: new Date().toISOString() })));
    setMarkingRead(false);
  }

  const links = [
    { label: 'Overview', href: `/dashboard/${business.id}`, icon: LayoutDashboard, exact: true },
    { label: 'Products', href: `/dashboard/${business.id}/products`, icon: Package, exact: false },
    { label: 'Categories', href: `/dashboard/${business.id}/categories`, icon: FolderTree, exact: false },
    { label: 'Content', href: `/dashboard/${business.id}/content`, icon: Palette, exact: false },
    { label: 'Settings', href: `/dashboard/${business.id}/settings`, icon: Settings, exact: false },
    { label: 'Approval', href: `/dashboard/${business.id}/approval`, icon: ClipboardCheck, exact: false },
  ] as const;

  const statusConfig: Record<string, { label: string; badgeClass: string; icon: LucideIcon }> = {
    draft: { label: 'Draft', badgeClass: 'bg-gray-100 text-gray-700 ring-1 ring-gray-600/10', icon: Clock },
    setup: { label: 'In Setup', badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20', icon: Settings },
    pending_approval: { label: 'Under Review', badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20', icon: Clock },
    approved: { label: 'Storefront Live', badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20', icon: CheckCircle2 },
    suspended: { label: 'Suspended', badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20', icon: ShieldAlert },
  };

  const currentStatus = statusConfig[business.lifecycle_status] || {
    label: business.lifecycle_status.replace('_', ' '),
    badgeClass: 'bg-gray-100 text-gray-700',
    icon: Clock,
  };

  const isLive = business.lifecycle_status === 'approved';

  return (
    <div className="min-h-screen bg-gray-50/40 text-gray-900 font-sans flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          
          {/* Left: Mobile Toggle + Brand + Business Selector */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>

            {/* Brand */}
            <Link href={`/dashboard/${business.id}`} className="flex items-center gap-2 font-bold text-sm text-gray-900 shrink-0">
              <div className="size-6 bg-black rounded-sm flex items-center justify-center text-white font-bold text-xs">
                S
              </div>
              <span className="hidden sm:inline tracking-tight">STOREfront</span>
            </Link>

            {isPlatformOwner && (
              <Link
                href="/platform"
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors shrink-0"
              >
                <ArrowLeft className="size-3.5" />
                <span className="hidden sm:inline">Back to Platform</span>
                <span className="sm:hidden">Platform</span>
              </Link>
            )}

            <span className="text-gray-300 hidden sm:inline">/</span>

            {/* Multi-business switcher or single business label */}
            {businesses.length > 1 ? (
              <div className="relative flex items-center min-w-0">
                <select
                  aria-label="Select business workspace"
                  value={business.id}
                  onChange={(e) => router.push(`/dashboard/${e.target.value}`)}
                  className="appearance-none pr-7 pl-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-black cursor-pointer truncate max-w-[140px] sm:max-w-[200px]"
                >
                  {businesses.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-gray-500" />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900 truncate">
                <Building2 className="size-3.5 text-gray-500 hidden sm:inline" />
                <span className="truncate max-w-[120px] sm:max-w-[200px]">{business.name}</span>
              </div>
            )}

            {/* Current Lifecycle Status Pill */}
            <span className={clsx(
              'hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0',
              currentStatus.badgeClass
            )}>
              <currentStatus.icon className="size-3" />
              {currentStatus.label}
            </span>
          </div>

          {/* Right: Public Preview + Notifications + User Profile + Logout */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Public Storefront Preview Action */}
            {isLive ? (
              <a
                href={`/${business.slug}`}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors"
                title="Open live public storefront"
              >
                <span>Live Store</span>
                <ExternalLink className="size-3.5" />
              </a>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-gray-100 text-gray-500" title="Storefront is not public yet">
                <span>Private</span>
              </span>
            )}

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                aria-label={`View alerts (${unreadCount} unread)`}
              >
                <Bell className="size-4 sm:size-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 size-2 rounded-full bg-blue-600 ring-2 ring-white" />
                )}
              </button>

              {notifDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white shadow-xl border border-gray-200 z-50 p-4 animate-in fade-in zoom-in-95 duration-100">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">Merchant Alerts</span>
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-blue-100 text-blue-800">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          disabled={markingRead}
                          className="text-[11px] font-semibold text-gray-700 hover:underline disabled:opacity-50"
                        >
                          {markingRead ? 'Clearing…' : 'Mark all read'}
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 py-1">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-gray-400">No alerts for this workspace.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div key={notif.id} className={clsx('py-2.5 px-1 text-xs', !notif.read_at && 'font-medium text-gray-900')}>
                            <p className="leading-snug">{notif.message}</p>
                            <p className="text-[10px] text-gray-400 mt-1">
                              {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-gray-200" />

            {/* Current User Info */}
            <div className="flex items-center gap-2" title={userEmail}>
              <div className="size-7 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs text-gray-700 font-medium hidden md:inline truncate max-w-[120px]">
                {displayName}
              </span>
            </div>

            <LogoutForm />
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-500">Navigation</span>
              <span className={clsx('px-2 py-0.5 rounded-full text-[10px] font-semibold', currentStatus.badgeClass)}>
                {currentStatus.label}
              </span>
            </div>
            {isPlatformOwner && (
              <Link
                href="/platform"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100"
              >
                <ArrowLeft className="size-4 text-gray-500" />
                Return to Platform
              </Link>
            )}
            {links.map((item) => {
              const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={clsx(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors',
                    isActive ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
                  )}
                >
                  <item.icon className={clsx('size-4', isActive ? 'text-white' : 'text-gray-500')} />
                  {item.label}
                </Link>
              );
            })}
            {isLive && (
              <a
                href={`/${business.slug}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-3 py-2 mt-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800"
              >
                <span>View Public Storefront</span>
                <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        )}
      </header>

      {/* Main Workspace Layout */}
      <div className="mx-auto flex max-w-7xl w-full flex-1 flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 sm:py-8">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block w-52 shrink-0">
          <nav className="space-y-1 sticky top-24">
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Store Workspace</p>
            {links.map((item) => {
              const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-gray-900 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  )}
                >
                  <item.icon className={clsx('size-4', isActive ? 'text-white' : 'text-gray-500')} />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-6 px-3">
              <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs shadow-2xs space-y-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Storefront URL</span>
                <p className="font-mono text-[11px] text-gray-800 break-all">/{business.slug}</p>
                {isLive ? (
                  <a
                    href={`/${business.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline pt-1"
                  >
                    Open public view ↗
                  </a>
                ) : (
                  <span className="text-[10px] text-gray-400 block pt-0.5">Private until approved</span>
                )}
              </div>
            </div>
          </nav>
        </aside>

        {/* Content View */}
        <main className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
