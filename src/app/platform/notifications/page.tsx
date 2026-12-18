import { getPlatformShellData } from '@/lib/platform-data';
import { TopBar } from '@/components/platform-admin/top-bar';
import { NotificationsList } from '@/components/platform-admin/notifications-list';
import { perfSpan } from '@/lib/perf/server';

export default async function NotificationsPage() {
  const { notifications } = await perfSpan('platform.notifications.page.data', getPlatformShellData);

  return (
    <main className="flex-1 flex flex-col h-screen overflow-hidden bg-gray-50/30">
      <TopBar pageTitle="Notifications" />
      
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-4xl mx-auto w-full">
          <NotificationsList initialNotifications={notifications} />
        </div>
      </div>
    </main>
  );
}
