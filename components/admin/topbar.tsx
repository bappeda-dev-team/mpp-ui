import { Menu, PanelLeftOpen } from 'lucide-react';
import Breadcrumb from './breadcrumb';
import type { AdminWorkspace } from './sidebar-items';
import styles from './shell.module.css';

export default function Topbar({
  sidebarOpen,
  onExpandSidebar,
  onOpenMobile,
  workspace,
}: {
  sidebarOpen: boolean;
  onExpandSidebar: () => void;
  onOpenMobile: () => void;
  workspace: AdminWorkspace;
}) {
  const isAdminOpd = workspace === 'admin-opd';
  const sidebarId = `${workspace}-sidebar`;
  return (
    <header className={styles.topbar}>
      <div className={styles.topbarLeft}>
        <button
          type="button"
          className={styles.mobileMenu}
          onClick={onOpenMobile}
          aria-label="Buka sidebar"
          aria-controls={sidebarId}
        >
          <Menu size={20} />
        </button>
        {!sidebarOpen && (
          <button
            type="button"
            className={styles.expandButton}
            onClick={onExpandSidebar}
            aria-label="Perluas sidebar"
            aria-controls={sidebarId}
            title="Perluas sidebar"
          >
            <PanelLeftOpen size={19} />
          </button>
        )}
        <Breadcrumb workspace={workspace} />
      </div>
      <div className={styles.topbarAccount}>
        <span className={styles.accountDetails}>
          <strong>{isAdminOpd ? 'Nadia Puspita' : 'Admin MPP'}</strong>
          <small>{isAdminOpd ? 'Admin OPD' : 'Super Admin'}</small>
        </span>
        <span
          className={styles.topbarAvatar}
          aria-label={isAdminOpd ? 'Nadia Puspita, Admin OPD' : 'Super Admin'}
        >
          {isAdminOpd ? 'NP' : 'SA'}
        </span>
      </div>
    </header>
  );
}
