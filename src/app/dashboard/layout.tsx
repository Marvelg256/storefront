import { requireUser } from '@/lib/auth/authorization';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser('/dashboard');
  return children;
}
