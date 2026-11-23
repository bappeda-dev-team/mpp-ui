'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { roleLabels } from '@/lib/auth-redirect';

export type SessionUser = {
  name?: string | null;
  role?: string | null;
};

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function UserMenu({ user }: { user: SessionUser }) {
  const [signingOut, setSigningOut] = useState(false);
  const name = user.name ?? 'Pengguna';
  const roleLabel = user.role ? (roleLabels[user.role] ?? user.role) : '';

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch {
      // Tetap lanjutkan logout lokal.
    }

    await signOut({ callbackUrl: '/?scenario=normal' });
  }

  return (
    <div className="tw-admin-topbarAccount flex items-center gap-4">
      <span className="tw-admin-accountDetails flex flex-col items-end leading-[1.2] [&_strong]:text-[0.75rem] [&_strong]:font-semibold [&_strong]:text-[#173e35] [&_small]:mt-[0.12rem] [&_small]:text-[0.65rem] [&_small]:text-[#65706d] max-[767px]:hidden">
        <strong>{name}</strong>
        <small>{roleLabel}</small>
      </span>
      <span
        className="tw-admin-topbarAvatar grid size-8 place-items-center rounded-[50%] bg-[#28665d] text-[0.7rem] font-semibold text-white"
        aria-hidden="true"
      >
        {initials(name)}
      </span>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        aria-label="Keluar dari akun"
        title="Keluar"
        className="grid size-8 place-items-center rounded-[0.4rem] text-[#65706d] transition hover:bg-[#edf3ef] hover:text-[#173e35] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut size={17} />
      </button>
    </div>
  );
}
