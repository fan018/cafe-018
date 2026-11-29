import { requireAdmin } from '@/lib/security';
import { AdminShell } from '@/components/admin-shell';

export default async function Panel({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell email={admin.email}>{children}</AdminShell>;
}
