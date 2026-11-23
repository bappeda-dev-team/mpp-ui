import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { roleDestination } from '@/lib/auth-redirect';
import LoginForm from './_components/login-form';

export const metadata: Metadata = { title: 'Masuk | MPP Kabupaten Ponorogo' };

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect(roleDestination(session.user.role));
  }

  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
