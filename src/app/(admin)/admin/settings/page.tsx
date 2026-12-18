import { mockTenants } from '@/lib/mock-data';
import { AdminSettingsForm } from '@/components/admin/admin-settings-form';

export default function AdminSettingsPage() {
  const tenant = mockTenants['meridian-supply'];

  return <AdminSettingsForm initialTenant={tenant} />;
}
