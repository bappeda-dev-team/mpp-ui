import { Suspense, type ReactNode } from 'react';
import AuthenticatedShell from '@/components/admin/authenticated-shell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
