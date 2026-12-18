'use client';
import Link from 'next/link';
import { Bell } from 'lucide-react';
export function NotificationBell({ unreadCount }: { unreadCount: number }) { return <Link href="/platform/notifications" aria-label={`${unreadCount} unread notifications`} className="relative text-gray-500 hover:text-gray-900 transition-colors"><Bell className="w-5 h-5" />{unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-500 px-1 text-center text-[9px] font-bold leading-4 text-white ring-2 ring-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}</Link>; }
