import { Menu, PanelLeftOpen } from 'lucide-react';
import Breadcrumb from './breadcrumb';
import type { AdminWorkspace } from './sidebar-items';
import UserMenu, { type SessionUser } from './user-menu';

export default function Topbar({
  sidebarOpen,
  onExpandSidebar,
  onOpenMobile,
  workspace,
  user,
}: {
  sidebarOpen: boolean;
  onExpandSidebar: () => void;
  onOpenMobile: () => void;
  workspace: AdminWorkspace;
  user?: SessionUser;
}) {
  const isAdminIpp = workspace === 'admin-ipp';
  const sidebarId = `${workspace}-sidebar`;
  return (
    <header
      className={
        'tw-admin-topbar flex items-center justify-between shrink-0 h-16 p-[0_1.75rem] bg-white border-b border-b-[#d9e1df] max-[767px]:px-4'
      }
    >
      <div
        className={
          'tw-admin-topbarLeft flex items-center gap-4 max-[767px]:gap-2'
        }
      >
        <button
          type="button"
          className={
            'tw-admin-mobileMenu hidden place-items-center w-8 h-8 rounded-[0.4rem] text-[#65706d] cursor-pointer [&:hover]:bg-[#edf3ef] [&:hover]:text-[#173e35] max-[767px]:grid'
          }
          onClick={onOpenMobile}
          aria-label="Buka sidebar"
          aria-controls={sidebarId}
        >
          <Menu size={20} />
        </button>
        {!sidebarOpen && (
          <button
            type="button"
            className={
              'tw-admin-expandButton grid place-items-center w-8 h-8 rounded-[0.4rem] text-[#65706d] cursor-pointer [&:hover]:bg-[#edf3ef] [&:hover]:text-[#173e35] max-[767px]:hidden'
            }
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
      <div className={'tw-admin-topbarAccount flex items-center gap-4'}>
        {user ? (
          <UserMenu user={user} />
        ) : (
          <>
            <span
              className={
                'tw-admin-accountDetails flex flex-col items-end leading-[1.2] [&_strong]:text-[0.75rem] [&_strong]:font-semibold [&_strong]:text-[#173e35] [&_small]:mt-[0.12rem] [&_small]:text-[0.65rem] [&_small]:text-[#65706d] max-[767px]:hidden'
              }
            >
              <strong>{isAdminIpp ? 'Nadia Puspita' : 'Admin MPP'}</strong>
              <small>{isAdminIpp ? 'Admin IPP' : 'Super Admin'}</small>
            </span>
            <span
              className={
                'tw-admin-topbarAvatar grid place-items-center w-8 h-8 rounded-[50%] text-white bg-[#28665d] text-[0.7rem] font-semibold'
              }
              aria-label={isAdminIpp ? 'Nadia Puspita, Admin IPP' : 'Super Admin'}
            >
              {isAdminIpp ? 'NP' : 'SA'}
            </span>
          </>
        )}
      </div>
    </header>
  );
}
