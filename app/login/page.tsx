import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { roleDestination } from '@/lib/auth-redirect';
import { getServerToken } from '@/lib/server-token';
import { hasActiveAccessToken } from '@/lib/workspace-access';
import LoginForm from './_components/login-form';

export const metadata: Metadata = { title: 'Masuk | MPP Kabupaten Ponorogo' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reauth?: string | string[] }>;
}) {
  const { reauth } = await searchParams;
  if (reauth !== '1') {
    const token = await getServerToken();

    if (hasActiveAccessToken(token)) {
      redirect(roleDestination(token.role));
    }
  }

  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
