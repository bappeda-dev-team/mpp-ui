import { Suspense, type ReactNode } from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getServerToken } from '@/lib/server-token';
import { getProfile } from '@/lib/profile';
import AuthenticatedShell from '@/components/admin/authenticated-shell';

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const token = await getServerToken();
  const profile = await getProfile(token?.accessToken, token?.tokenType);

  return (
    <Suspense fallback={null}>
      <AuthenticatedShell
        user={{
          name: profile?.nama ?? session?.user?.name,
          role: profile?.role ?? session?.user?.role,
        }}
      >
        {children}
      </AuthenticatedShell>
    </Suspense>
  );
}
