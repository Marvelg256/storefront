import { Sidebar } from '@/components/platform-admin/sidebar';
import { getPlatformShellData } from '@/lib/platform-data';

export const metadata = {
  title: 'Platform Console | STOREfront',
  description: 'Private control center for the STOREfront platform.',
};

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { pendingApprovals, notifications } = await getPlatformShellData();

  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const pendingCount = pendingApprovals.length;

  return (
    <div className="flex min-h-screen bg-gray-50/30 text-gray-900 font-sans">
      <Sidebar pendingCount={pendingCount} unreadCount={unreadCount} />
      <div className="flex-1 flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}
