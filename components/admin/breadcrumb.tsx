'use client';

import { usePathname } from 'next/navigation';
import {
  Building2,
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  Database,
  LayoutDashboard,
  ListTree,
  MessageSquareText,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';

import type { AdminWorkspace } from './sidebar-items';

const SEGMENT_LABELS: Record<string, string> = {
  'data-master': 'Data Master',
  opd: 'Master IPP',
  'jenis-layanan': 'Master Jenis Layanan',
  role: 'Master Role',
  pegawai: 'Master Pegawai',
  'verifikasi-admin-opd': 'Verifikasi Admin IPP',
  'verifikasi-layanan': 'Verifikasi Layanan',
  'kelola-layanan': 'Kelola Layanan',
  'registrasi-loket': 'Registrasi Loket',
  'alokasi-shift': 'Penugasan Shift',
  'rating-masukan': 'Rating dan Masukan Pelanggan',
};

const SEGMENT_ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  'data-master': Database,
  opd: Building2,
  'jenis-layanan': ListTree,
  role: ShieldCheck,
  pegawai: Users,
  'verifikasi-admin-opd': UserCheck,
  'verifikasi-layanan': ClipboardCheck,
  'kelola-layanan': ListTree,
  'registrasi-loket': Store,
  'alokasi-shift': CalendarClock,
  'rating-masukan': MessageSquareText,
};

function formatSegment(segment: string) {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];

  return segment
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getBreadcrumbSegments(pathname: string, workspace: AdminWorkspace) {
  const segments = pathname.split('/').filter(Boolean);
  const root = workspace === 'admin-opd' ? 'admin-opd' : 'super-admin';
  const adminIndex = segments.indexOf(root);
  const pageSegments =
    adminIndex >= 0 ? segments.slice(adminIndex + 1) : segments;

  return pageSegments.length ? pageSegments : ['dashboard'];
}

export default function Breadcrumb({
  workspace,
}: {
  workspace: AdminWorkspace;
}) {
  const pathname = usePathname();
  const segments = getBreadcrumbSegments(pathname, workspace);
  const rootSegment = segments[0] ?? 'dashboard';
  const Icon = SEGMENT_ICONS[rootSegment] ?? LayoutDashboard;

  return (
    <nav
      aria-label="Breadcrumb"
      className={
        'tw-admin-breadcrumb flex items-center gap-2 text-[0.8rem] text-[#65706d] min-w-0 max-[767px]:gap-[0.4rem] max-[767px]:text-[0.75rem]'
      }
    >
      <Icon
        className={'tw-admin-breadcrumbIcon shrink-0'}
        size={15}
        aria-hidden="true"
      />
      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1;

        return (
          <span
            key={`${segment}-${index}`}
            className={
              'tw-admin-breadcrumbItem flex items-center gap-2 min-w-0 whitespace-nowrap max-[767px]:not-last:hidden'
            }
          >
            {index > 0 && (
              <ChevronRight
                className={
                  'tw-admin-breadcrumbSeparator shrink-0 opacity-[0.45] max-[767px]:[.tw-admin-breadcrumbItem:last-child_&]:hidden'
                }
                size={12}
                aria-hidden="true"
              />
            )}
            <span
              className={
                isLast
                  ? 'tw-admin-breadcrumbCurrent font-semibold text-[#173e35]'
                  : undefined
              }
              aria-current={isLast ? 'page' : undefined}
            >
              {formatSegment(segment)}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
