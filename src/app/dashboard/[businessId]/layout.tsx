import { isCurrentUserPlatformOwner, requireBusinessAdmin } from '@/lib/auth/authorization';
import { listAuthorizedBusinesses, getBusinessWorkspace, getBusinessAdminNotifications } from '@/lib/business-admin/repository';
import { DashboardShell } from '@/components/business-admin/dashboard-shell';
import { perfSpan } from '@/lib/perf/server';

export default async function BusinessDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const context = await requireBusinessAdmin(businessId, `/dashboard/${businessId}`);
  const isPlatformOwner = await isCurrentUserPlatformOwner();

  const [workspace, businesses, notifications] = await perfSpan('dashboard.layout.data', () => Promise.all([
    getBusinessWorkspace(businessId),
    listAuthorizedBusinesses(),
    getBusinessAdminNotifications(businessId),
  ]));

  return (
    <DashboardShell
      business={workspace.business}
      businesses={businesses}
      userEmail={context.user.email ?? ''}
      displayName={context.profile?.display_name || context.user.email || 'Admin'}
      isPlatformOwner={isPlatformOwner}
      notifications={notifications}
    >
      {children}
    </DashboardShell>
  );
}
