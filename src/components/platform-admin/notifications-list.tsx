'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PlatformNotification } from '@/types/platform';
import { markNotificationsReadAction } from '@/app/platform/actions';
import { Bell, Info, AlertTriangle, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

export function NotificationsList({ initialNotifications }: { initialNotifications: PlatformNotification[] }) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [isMarking, setIsMarking] = useState(false);

  async function handleMarkRead() {
    setIsMarking(true);
    await markNotificationsReadAction();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setIsMarking(false);
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const iconMap = {
    info: <Info className="size-4 text-blue-500" />,
    warning: <AlertTriangle className="size-4 text-amber-500" />,
    alert: <AlertCircle className="size-4 text-rose-500" />,
    success: <CheckCircle className="size-4 text-emerald-500" />,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gray-100 text-gray-700 rounded-lg">
            <Bell className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Platform Notifications</h2>
            <p className="text-xs sm:text-sm text-gray-500">
              {unreadCount === 0
                ? 'All caught up. No unread alerts.'
                : `You have ${unreadCount} unread alert${unreadCount !== 1 ? 's' : ''} requiring operator attention.`}
            </p>
          </div>
        </div>
        
        {unreadCount > 0 && (
          <button 
            onClick={handleMarkRead}
            disabled={isMarking}
            className="text-xs font-semibold text-gray-900 hover:underline disabled:opacity-50 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors"
          >
            {isMarking ? 'Marking…' : 'Mark all as read'}
          </button>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-xs sm:text-sm">
            No notifications recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {notifications.map((notif) => {
              const isApproval = notif.message.toLowerCase().includes('approval') || notif.message.toLowerCase().includes('submitted');
              const linkHref = notif.relatedBusinessId
                ? (isApproval ? '/platform/approvals' : `/platform/businesses/${notif.relatedBusinessId}`)
                : null;

              return (
                <li 
                  key={notif.id} 
                  className={clsx(
                    'p-4 sm:p-5 flex items-start gap-3.5 transition-colors',
                    notif.read ? 'bg-white' : 'bg-blue-50/25'
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    {iconMap[notif.type] || iconMap.info}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={clsx('text-xs sm:text-sm leading-relaxed', notif.read ? 'text-gray-700' : 'text-gray-900 font-semibold')}>
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[11px] text-gray-400">
                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                      </span>
                      {linkHref && (
                        <Link
                          href={linkHref}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-900 hover:underline"
                        >
                          {isApproval ? 'Open Approval Review' : 'Inspect Business'} <ArrowRight className="size-3" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {!notif.read && (
                    <div className="shrink-0 pt-1">
                      <span className="size-2 rounded-full bg-blue-600 block" title="Unread" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
