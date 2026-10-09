import { Suspense, type ReactNode } from 'react';
import AuthenticatedShell from '@/components/admin/authenticated-shell';

export default function AdminOpdLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthenticatedShell workspace="admin-opd">{children}</AuthenticatedShell>
    </Suspense>
  );
}
