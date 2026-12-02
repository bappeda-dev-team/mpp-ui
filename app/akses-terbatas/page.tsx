import type { Metadata } from 'next';
import { loginPath } from '@/lib/auth-redirect';
import AccessNoticeDialog from './access-notice-dialog';

export const metadata: Metadata = {
  title: 'Akses Petugas | MPP Kabupaten Ponorogo',
  robots: { index: false },
};

export default async function AccessNoticePage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[];
    callbackUrl?: string | string[];
  }>;
}) {
  const { status, callbackUrl } = await searchParams;

  return (
    <main id="main-content" className="min-h-dvh bg-background">
      <AccessNoticeDialog
        forbidden={status === '403'}
        loginHref={loginPath(
          typeof callbackUrl === 'string' ? callbackUrl : null,
        )}
      />
    </main>
  );
}
