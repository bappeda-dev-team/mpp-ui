import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { buttonVariants } from '@/components/admin/ui/button';
import { loginPath } from '@/lib/auth-redirect';
import { getCheckInAccess } from '@/services/antrian.service';
import CheckInScreen from './check-in-screen';

export const metadata: Metadata = {
  title: 'Check-in Antrean | MPP Kabupaten Ponorogo',
  robots: { index: false },
};

export default async function CheckInPage() {
  const { status } = await getCheckInAccess();

  return (
    <main
      id="main-content"
      className="min-h-dvh bg-background text-foreground print:min-h-0 print:bg-white print:text-black"
    >
      <header className="border-b bg-card print:hidden">
        <div className="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/logo_ponorogo.png"
              width={38}
              height={44}
              alt=""
              className="h-10 w-9 object-contain"
            />
            <span className="text-sm font-semibold sm:text-base">
              MPP Kabupaten Ponorogo
            </span>
          </div>
          <Link
            href="/kiosk"
            className={buttonVariants({ variant: 'ghost', size: 'lg' })}
          >
            <ArrowLeft aria-hidden="true" /> Kembali ke kiosk
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12 print:p-0">
        <div className="mb-7 space-y-3 sm:mb-9 print:hidden">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Check-in antrean
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Gunakan kode pada bukti reservasi untuk mencetak nomor antrean Anda.
          </p>
        </div>

        {status === null ? (
          <CheckInScreen />
        ) : (
          <section className="max-w-xl space-y-4 rounded-2xl border bg-card p-6 sm:p-8 print:hidden">
            <LockKeyhole aria-hidden="true" className="size-7 text-primary" />
            <h2 className="text-xl font-semibold">
              Layar perlu diaktifkan petugas
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {status === 403
                ? 'Gunakan akun petugas MPP untuk mengaktifkan kiosk.'
                : 'Hubungi petugas untuk mengaktifkan check-in di kiosk ini.'}
            </p>
            <Link
              href={loginPath('/kiosk/check-in')}
              className={buttonVariants({ size: 'lg' })}
            >
              Masuk sebagai petugas
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
