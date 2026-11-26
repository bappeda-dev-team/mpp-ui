import {
  Building2,
  CalendarClock,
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

export type NavItem = {
  href: string;
  icon: LucideIcon;
  label: string;
  subItems?: NavItem[];
};

export type AdminWorkspace = 'super-admin' | 'admin-ipp';

export const SUPER_ADMIN_NAV_ITEMS: NavItem[] = [
  { href: '/super-admin', icon: LayoutDashboard, label: 'Dashboard' },
  {
    href: 'data-master',
    icon: Database,
    label: 'Data Master',
    subItems: [
      {
        href: '/super-admin/data-master/opd',
        icon: Building2,
        label: 'Master IPP',
      },
      {
        href: '/super-admin/data-master/jenis-layanan',
        icon: ListTree,
        label: 'Master Jenis Layanan',
      },
      {
        href: '/super-admin/data-master/role',
        icon: ShieldCheck,
        label: 'Master Role',
      },
      {
        href: '/super-admin/data-master/pegawai',
        icon: Users,
        label: 'Master Pegawai',
      },
    ],
  },
  {
    href: '/super-admin/verifikasi-admin-ipp',
    icon: UserCheck,
    label: 'Verifikasi Admin IPP',
  },
  {
    href: '/super-admin/verifikasi-layanan',
    icon: ClipboardCheck,
    label: 'Verifikasi Layanan',
  },
];

export const ADMIN_IPP_NAV_ITEMS: NavItem[] = [
  { href: '/admin-ipp', icon: LayoutDashboard, label: 'Dashboard' },
  {
    href: 'data-master',
    icon: Database,
    label: 'Data Master',
    subItems: [
      {
        href: '/admin-ipp/data-master/jenis-layanan',
        icon: ListTree,
        label: 'Master Jenis Layanan',
      },
      {
        href: '/admin-ipp/data-master/pegawai',
        icon: Users,
        label: 'Master Pegawai',
      },
    ],
  },
  {
    href: '/admin-ipp/kelola-layanan',
    icon: ListTree,
    label: 'Kelola Layanan',
  },
  {
    href: '/admin-ipp/registrasi-loket',
    icon: Store,
    label: 'Registrasi Loket',
  },
  {
    href: '/admin-ipp/alokasi-shift',
    icon: CalendarClock,
    label: 'Alokasi Shift',
  },
  {
    href: '/admin-ipp/rating-masukan',
    icon: MessageSquareText,
    label: 'Rating & Masukan',
  },
];

export function getNavItems(workspace: AdminWorkspace): NavItem[] {
  return workspace === 'admin-ipp'
    ? ADMIN_IPP_NAV_ITEMS
    : SUPER_ADMIN_NAV_ITEMS;
}

export function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.subItems)
    return item.subItems.some((child) => isItemActive(child, pathname));
  const isWorkspaceRoot =
    item.href === '/super-admin' || item.href === '/admin-ipp';
  return (
    pathname === item.href ||
    (!isWorkspaceRoot && pathname.startsWith(`${item.href}/`))
  );
}

export function findActiveItem(
  items: NavItem[],
  pathname: string,
): NavItem | undefined {
  for (const item of items) {
    if (item.subItems) {
      const active = findActiveItem(item.subItems, pathname);
      if (active) return active;
    } else if (isItemActive(item, pathname)) return item;
  }
}
