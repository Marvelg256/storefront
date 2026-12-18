'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Store, ClipboardCheck, Bell, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';
import { LogoutForm } from '@/components/auth/logout-form';

interface SidebarProps {
  pendingCount?: number;
  unreadCount?: number;
}

export function Sidebar({ pendingCount = 0, unreadCount = 0 }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Overview', href: '/platform', icon: LayoutDashboard, exact: true },
    { name: 'Businesses', href: '/platform/businesses', icon: Store, exact: false },
    { name: 'Approvals', href: '/platform/approvals', icon: ClipboardCheck, exact: false, badge: pendingCount > 0 ? pendingCount : null },
    { name: 'Notifications', href: '/platform/notifications', icon: Bell, exact: false, badge: unreadCount > 0 ? unreadCount : null },
  ];

  return (
    <aside className="w-64 border-r border-gray-200 bg-gray-50/70 hidden md:flex flex-col flex-shrink-0 h-screen sticky top-0">
      <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 bg-white">
        <Link href="/platform" className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-black rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold leading-none">S</span>
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs tracking-tight text-gray-900 leading-none">STOREfront</span>
            <span className="text-[10px] text-gray-500 font-medium tracking-wider uppercase mt-0.5">Platform Console</span>
          </div>
        </Link>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
          <ShieldCheck className="size-3" />
          Owner
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Management</p>
        {navItems.map((item) => {
          const isActive = item.exact 
            ? pathname === item.href
            : pathname.startsWith(item.href) && item.href !== '#';
            
          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                'flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive 
                  ? 'bg-white text-gray-900 shadow-xs ring-1 ring-gray-200' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={clsx('w-4 h-4', isActive ? 'text-gray-900' : 'text-gray-500')} />
                {item.name}
              </div>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className={clsx(
                  'px-1.5 py-0.5 text-[10px] font-semibold rounded-full',
                  isActive ? 'bg-gray-900 text-white' : 'bg-amber-100 text-amber-900'
                )}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-3 px-2 py-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-xs font-bold text-white shrink-0">
              PO
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-gray-900 truncate">Platform Owner</span>
              <span className="text-[10px] text-gray-500 truncate">System Operator</span>
            </div>
          </div>
          <LogoutForm />
        </div>
      </div>
    </aside>
  );
}
