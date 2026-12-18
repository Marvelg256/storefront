import { NotificationBell } from './notification-bell';
import { getPlatformShellData } from '@/lib/platform-data';
import { TopBarCreateButton } from './top-bar-create-button';
import { MobileNav } from './mobile-nav';

export async function TopBar({ pageTitle }: { pageTitle: string }) {
  const { notifications, pendingApprovals } = await getPlatformShellData();
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const pendingApprovalsCount = pendingApprovals.length;

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <MobileNav unreadCount={unreadCount} pendingApprovalsCount={pendingApprovalsCount} />
        <h1 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{pageTitle}</h1>
      </div>
      <div className="flex items-center gap-3 sm:gap-4">
        <TopBarCreateButton />
        <div className="w-px h-6 bg-gray-200 hidden sm:block" />
        <NotificationBell unreadCount={unreadCount} />
        <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-xs font-bold text-white shrink-0">
          PO
        </div>
      </div>
    </header>
  );
}
