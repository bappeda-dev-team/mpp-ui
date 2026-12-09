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
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const { reauth, scenario } = query;
  if (reauth !== '1') {
    const token = await getServerToken();

    if (hasActiveAccessToken(token) && token.role !== 'citizen') {
      redirect(roleDestination(token.role));
    }
  }

  const scenarios = Array.isArray(scenario) ? scenario : [scenario];
  if (scenarios.includes('normal')) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      const values = Array.isArray(value) ? value : [value];
      for (const item of values) {
        if (item !== undefined && (key !== 'scenario' || item !== 'normal')) {
          params.append(key, item);
        }
      }
    }
    redirect(params.size ? `/login?${params}` : '/login');
  }

  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
