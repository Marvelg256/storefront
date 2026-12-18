'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LayoutDashboard, Store, ClipboardCheck, Bell } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { name: 'Overview', href: '/platform', icon: LayoutDashboard, exact: true },
  { name: 'Businesses', href: '/platform/businesses', icon: Store, exact: false },
  { name: 'Approvals', href: '/platform/approvals', icon: ClipboardCheck, exact: false },
  { name: 'Notifications', href: '/platform/notifications', icon: Bell, exact: false },
];

export function MobileNav({ unreadCount, pendingApprovalsCount }: { unreadCount?: number; pendingApprovalsCount?: number }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        aria-label="Open platform menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setOpen(false)}
          />

          <div className="relative flex flex-col w-full max-w-xs bg-white h-full shadow-2xl p-6 z-10 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-black rounded-sm flex items-center justify-center">
                  <span className="text-white text-xs font-bold leading-none">S</span>
                </div>
                <span className="font-semibold text-sm tracking-tight text-gray-900">Platform Owner</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 space-y-1.5">
              {navItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href) && item.href !== '#';

                const badge = item.name === 'Approvals' && pendingApprovalsCount && pendingApprovalsCount > 0
                  ? pendingApprovalsCount
                  : item.name === 'Notifications' && unreadCount && unreadCount > 0
                  ? unreadCount
                  : null;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={clsx(
                      'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className={clsx('w-4 h-4', isActive ? 'text-white' : 'text-gray-500')} />
                      {item.name}
                    </div>
                    {badge !== null && (
                      <span className={clsx(
                        'px-1.5 py-0.5 text-[10px] font-semibold rounded-full',
                        isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                      )}>
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-gray-100 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-xs font-bold text-white">
                PO
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-gray-900">Platform Owner</span>
                <span className="text-[11px] text-gray-500">System Operator</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
