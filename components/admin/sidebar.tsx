'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronDown, LogOut, PanelLeftClose, X } from 'lucide-react';
import { parseScenario, scenarioHref } from '@/lib/mpp-data';
import { cn } from '@/lib/utils';
import {
  getNavItems,
  isItemActive,
  type AdminWorkspace,
} from './sidebar-items';
import styles from './shell.module.css';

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
  const workspaceLabel = isAdminOpd ? 'Admin OPD' : 'Super Admin';
  const organizationLabel = 'MPP Kab Ponorogo';
  const sidebarId = `${workspace}-sidebar`;
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      navItems
        .filter((item) => item.subItems && isItemActive(item, pathname))
        .map((item) => [item.href, true]),
    ),
  );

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
    if (!isOpen) {
      setIsOpen(true);
      setOpenMenus((current) => ({ ...current, [href]: true }));
      return;
    }
    setOpenMenus((current) => ({ ...current, [href]: !current[href] }));
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        id={sidebarId}
        aria-label={`Sidebar ${workspaceLabel}`}
        className={cn(
          styles.sidebar,
          !isOpen && styles.collapsed,
          mobileOpen && styles.mobileOpen,
        )}
      >
        <div className={styles.sidebarPanel}>
          <div className={styles.brandHeader}>
            <Link
              href={scenarioHref(rootHref, scenario)}
              onClick={() => setMobileOpen(false)}
              className={styles.brand}
              title={`MPP Kab Ponorogo · ${workspaceLabel}`}
            >
              <span className={styles.brandIcon}>
                <Image
                  src="/logo_ponorogo.png"
                  alt="Lambang Kabupaten Ponorogo"
                  fill
                  sizes="36px"
                  className={styles.brandLogo}
                  priority
                />
              </span>
              <span className={styles.expandedOnly}>
                <strong>{organizationLabel}</strong>
                <small>{workspaceLabel}</small>
              </span>
            </Link>
            <button
              type="button"
              className={cn(
                styles.iconButton,
                styles.desktopCollapse,
                styles.expandedOnly,
              )}
              onClick={() => setIsOpen(false)}
              aria-label="Ciutkan sidebar"
              title="Ciutkan sidebar"
            >
              <PanelLeftClose size={17} />
            </button>
            <button
              type="button"
              className={cn(styles.iconButton, styles.mobileClose)}
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup sidebar"
            >
              <X size={18} />
            </button>
          </div>

          <nav
            className={styles.navigation}
            aria-label={`Navigasi ${workspaceLabel}`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item, pathname);
              const expanded = Boolean(openMenus[item.href]);
              if (item.subItems)
                return (
                  <div key={item.href}>
                    <button
                      type="button"
                      title={!isOpen ? item.label : undefined}
                      aria-label={item.label}
                      aria-expanded={expanded && (isOpen || mobileOpen)}
                      aria-controls={`menu-${item.href}`}
                      onClick={() => handleMenuClick(item.href)}
                      className={cn(
                        styles.navItem,
                        active && styles.activeParent,
                      )}
                    >
                      <Icon size={18} className={styles.navIcon} />
                      <span
                        className={cn(styles.navLabel, styles.expandedOnly)}
                      >
                        {item.label}
                      </span>
                      <ChevronDown
                        size={14}
                        className={cn(
                          styles.chevron,
                          styles.expandedOnly,
                          !expanded && styles.chevronClosed,
                        )}
                      />
                    </button>
                    <div
                      id={`menu-${item.href}`}
                      className={styles.submenu}
                      hidden={!expanded || (!isOpen && !mobileOpen)}
                    >
                      {item.subItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const subActive = isItemActive(sub, pathname);
                        return (
                          <div key={sub.href} className={styles.branch}>
                            <Link
                              href={scenarioHref(sub.href, scenario)}
                              onClick={() => setMobileOpen(false)}
                              aria-current={subActive ? 'page' : undefined}
                              className={cn(
                                styles.subItem,
                                subActive && styles.activeSubItem,
                              )}
                            >
                              <SubIcon size={15} />
                              <span>{sub.label}</span>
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
                  title={!isOpen ? item.label : undefined}
                  aria-label={item.label}
                  className={cn(styles.navItem, active && styles.activeParent)}
                >
                  <Icon size={18} className={styles.navIcon} />
                  <span className={cn(styles.navLabel, styles.expandedOnly)}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className={styles.userFooter}>
            <Link
              href={scenarioHref('/', scenario)}
              onClick={() => setMobileOpen(false)}
              className={styles.logoutButton}
              aria-label="Keluar"
              title="Keluar"
            >
              <LogOut size={18} aria-hidden="true" />
              <span className={styles.expandedOnly}>Keluar</span>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
