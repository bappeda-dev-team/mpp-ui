'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronDown, LogOut, PanelLeftClose, X } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { parseScenario, scenarioHref } from '@/lib/mpp-data';
import { cn } from '@/lib/utils';
import {
  getNavItems,
  isItemActive,
  type AdminWorkspace,
} from './sidebar-items';

const navItemClass =
  'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-[#d4e4de] transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b5dbc5] motion-reduce:transition-none';
const activeItemClass =
  'bg-white font-semibold text-[#173e35] shadow-sm hover:bg-white hover:text-[#173e35]';

export default function Sidebar({
  isOpen,
  setIsOpen,
  mobileOpen,
  setMobileOpen,
  workspace,
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (value: boolean) => void;
  workspace: AdminWorkspace;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scenario = parseScenario(searchParams.get('scenario'));
  const navItems = getNavItems(workspace);
  const isAdminOpd = workspace === 'admin-opd';
  const rootHref = isAdminOpd ? '/admin-opd' : '/super-admin';
  const workspaceLabel = isAdminOpd ? 'Admin IPP' : 'Super Admin';
  const sidebarId = `${workspace}-sidebar`;
  const compact = !isOpen && !mobileOpen;
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      navItems
        .filter((item) => item.subItems && isItemActive(item, pathname))
        .map((item) => [item.href, true]),
    ),
  );

  const [signingOut, setSigningOut] = useState(false);
  const [previousPathname, setPreviousPathname] = useState(pathname);

  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    const activeParents = navItems.filter(
      (item) => item.subItems && isItemActive(item, pathname),
    );
    if (activeParents.length)
      setOpenMenus((current) => ({
        ...current,
        ...Object.fromEntries(activeParents.map((item) => [item.href, true])),
      }));
  }

  function handleMenuClick(href: string) {
    if (compact) {
      setIsOpen(true);
      setOpenMenus((current) => ({ ...current, [href]: true }));
      return;
    }
    setOpenMenus((current) => ({ ...current, [href]: !current[href] }));
  }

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
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-55 hidden bg-[#0a221c]/40 max-md:block"
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        id={sidebarId}
        aria-label={`Sidebar ${workspaceLabel}`}
        className={cn(
          'relative z-1 h-full shrink-0 transition-[width] duration-200 motion-reduce:transition-none max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-60 max-md:w-62 max-md:transition-transform max-md:duration-300',
          compact ? 'w-18' : 'w-62',
          mobileOpen
            ? 'max-md:visible max-md:translate-x-0'
            : 'max-md:invisible max-md:-translate-x-full',
        )}
      >
        <div className="flex h-full w-full flex-col overflow-hidden border-r border-[#34594b]! bg-linear-to-b from-[#173e35] to-[#12352e] text-[#d4e4de]">
          <div
            className={cn(
              'flex h-16 shrink-0 items-center border-b border-[#d4e4de]/35!',
              compact ? 'justify-center px-2' : 'justify-between px-4',
            )}
          >
            <Link
              href={scenarioHref(rootHref, scenario)}
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 items-center gap-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b5dbc5]"
              title={`MPP Kab Ponorogo · ${workspaceLabel}`}
            >
              <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white shadow-sm">
                <Image
                  src="/logo_ponorogo.png"
                  alt="Lambang Kabupaten Ponorogo"
                  fill
                  sizes="36px"
                  className="object-cover"
                  priority
                />
              </span>
              {!compact && (
                <span className="min-w-0">
                  <strong className="block truncate text-sm leading-tight font-semibold">
                    MPP Kab Ponorogo
                  </strong>
                  <small className="mt-1 block text-xs text-[#9dbcb0]">
                    {workspaceLabel}
                  </small>
                </span>
              )}
            </Link>
            {!compact && (
              <button
                type="button"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-[#9dbcb0] transition-colors hover:bg-white/10 hover:text-white max-md:hidden"
                onClick={() => setIsOpen(false)}
                aria-label="Ciutkan sidebar"
                title="Ciutkan sidebar"
              >
                <PanelLeftClose size={17} />
              </button>
            )}
            <button
              type="button"
              className="hidden size-8 shrink-0 place-items-center rounded-lg text-[#9dbcb0] hover:bg-white/10 hover:text-white max-md:grid"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup sidebar"
            >
              <X size={18} />
            </button>
          </div>

          <nav
            className={cn(
              'flex min-h-0 flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto py-5',
              compact ? 'px-2' : 'px-3',
            )}
            aria-label={`Navigasi ${workspaceLabel}`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item, pathname);
              const expanded = Boolean(openMenus[item.href]);
              const subItems = item.subItems;
              if (subItems)
                return (
                  <div key={item.href}>
                    <button
                      type="button"
                      title={compact ? item.label : undefined}
                      aria-label={item.label}
                      aria-expanded={expanded && !compact}
                      aria-controls={`menu-${item.href}`}
                      onClick={() => handleMenuClick(item.href)}
                      className={cn(
                        navItemClass,
                        compact && 'justify-center px-2',
                        active && 'font-semibold text-white',
                      )}
                    >
                      <Icon size={19} className="shrink-0" aria-hidden="true" />
                      {!compact && (
                        <>
                          <span className="min-w-0 flex-1 truncate">
                            {item.label}
                          </span>
                          <ChevronDown
                            size={15}
                            className={cn(
                              'shrink-0 text-[#9dbcb0] transition-transform duration-200',
                              expanded && 'rotate-180',
                            )}
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                    <div
                      id={`menu-${item.href}`}
                      className="relative ml-6 mt-1 space-y-1 pl-5 before:absolute before:top-0 before:bottom-10 before:left-0 before:w-px before:bg-[#7fa999]/55 before:content-['']"
                      hidden={!expanded || compact}
                    >
                      {subItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const subActive = isItemActive(sub, pathname);
                        return (
                          <div
                            key={sub.href}
                            className="relative before:absolute before:-left-5 before:top-0 before:h-1/2 before:w-5 before:rounded-bl-xl before:border-b before:border-l before:border-[#7fa999]/55 before:content-['']"
                          >
                            <Link
                              href={scenarioHref(sub.href, scenario)}
                              onClick={() => setMobileOpen(false)}
                              aria-current={subActive ? 'page' : undefined}
                              title={sub.label}
                              className={cn(
                                'flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-[13px] font-medium text-[#9dbcb0] transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b5dbc5]',
                                subActive && activeItemClass,
                              )}
                            >
                              <SubIcon
                                size={15}
                                className="shrink-0"
                                aria-hidden="true"
                              />
                              <span className="min-w-0 truncate">
                                {sub.label}
                              </span>
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              return (
                <Link
                  key={item.href}
                  href={scenarioHref(item.href, scenario)}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  title={compact ? item.label : undefined}
                  aria-label={item.label}
                  className={cn(
                    navItemClass,
                    compact && 'justify-center px-2',
                    active && activeItemClass,
                  )}
                >
                  <Icon size={19} className="shrink-0" aria-hidden="true" />
                  {!compact && (
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div
            className={cn(
              'shrink-0 border-t border-[#d4e4de]/35! py-3',
              compact ? 'px-2' : 'px-3',
            )}
          >
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className={cn(
                navItemClass,
                'rounded-full border border-[#d4e4de]/45! bg-white/8 px-4 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60',
                compact && 'justify-center px-2',
              )}
              aria-label="Keluar"
              title="Keluar"
            >
              <LogOut size={19} aria-hidden="true" />
              {!compact && <span>Keluar</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
