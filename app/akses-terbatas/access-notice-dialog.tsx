'use client';

import Link from 'next/link';
import { LockKeyhole, ShieldAlert } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { buttonVariants } from '@/components/admin/ui/button';

export default function AccessNoticeDialog({
  forbidden,
  loginHref,
}: {
  forbidden: boolean;
  loginHref: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const Icon = forbidden ? ShieldAlert : LockKeyhole;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby="access-notice-title"
      aria-describedby="access-notice-description"
      onCancel={(event) => event.preventDefault()}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border bg-popover text-popover-foreground shadow-xl backdrop:bg-black/20 backdrop:backdrop-blur-xs"
    >
      <div className="flex flex-col gap-2 p-5">
        <span className="grid size-10 place-items-center rounded-md bg-muted">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h1 id="access-notice-title" className="text-base font-semibold">
          {forbidden ? 'Akses ditolak' : 'Anda belum login'}
        </h1>
        <p
          id="access-notice-description"
          className="text-sm text-muted-foreground"
        >
          {forbidden
            ? 'Role akun Anda tidak memiliki izin membuka halaman ini. Masuk dengan akun yang sesuai.'
            : 'Silakan login untuk membuka halaman ini.'}
        </p>
      </div>
      <div className="flex justify-end border-t bg-muted/50 p-4">
        <Link href={loginHref} className={buttonVariants({ size: 'lg' })}>
          Login
        </Link>
      </div>
    </dialog>
  );
}
