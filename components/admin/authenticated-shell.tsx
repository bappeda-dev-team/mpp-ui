'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './sidebar';
import Topbar from './topbar';
import type { AdminWorkspace } from './sidebar-items';
import type { SessionUser } from './user-menu';

export default function AuthenticatedShell({
  children,
  workspace = 'super-admin',
  user,
}: {
  children: ReactNode;
  workspace?: AdminWorkspace;
  user?: SessionUser;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const previousLeftRef = useRef<number | null>(null);
  const workspaceAnimationRef = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    const nextLeft = workspace.offsetLeft;
    const previousLeft = previousLeftRef.current;
    previousLeftRef.current = nextLeft;

    // Resize the dashboard once; animate only its visual position so charts
    // aren't resized by a width transition on every animation frame.
    const currentTransform = getComputedStyle(workspace).transform;
    const currentTranslation =
      currentTransform === 'none'
        ? 0
        : new DOMMatrixReadOnly(currentTransform).m41;
    workspaceAnimationRef.current?.cancel();
    workspaceAnimationRef.current = null;
    if (
      previousLeft === null ||
      previousLeft === nextLeft ||
      window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)')
        .matches
    )
      return;

    workspaceAnimationRef.current = workspace.animate(
      [
        {
          transform: `translateX(${previousLeft + currentTranslation - nextLeft}px)`,
        },
        { transform: 'translateX(0)' },
      ],
      { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }, [sidebarOpen]);

  useEffect(
    () => () => {
      workspaceAnimationRef.current?.cancel();
    },
    [],
  );

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const sidebar = document.getElementById(`${workspace}-sidebar`);
    const previousFocus = document.activeElement as HTMLElement | null;
    const getFocusable = () =>
      Array.from(
        sidebar?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0);
    getFocusable()[0]?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [mobileOpen, workspace]);

  return (
    <div
      className={`admin-dashboard ${'tw-admin-shell [--nav-bg:#173e35] [--nav-text:#d4e4de] [--nav-muted:#9dbcb0] [--nav-border:#34594b] [--nav-hover:#224c3f] [--nav-active:#2d5b4a] flex h-dvh overflow-hidden bg-[#f7f8fa]'}`}
    >
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        workspace={workspace}
      />
      <div
        ref={workspaceRef}
        className={
          'tw-admin-workspace flex flex-col flex-1 min-w-0 bg-[#f7f8fa]'
        }
        inert={mobileOpen || undefined}
      >
        <Topbar
          sidebarOpen={sidebarOpen}
          onExpandSidebar={() => setSidebarOpen(true)}
          onOpenMobile={() => setMobileOpen(true)}
          workspace={workspace}
          user={user}
        />
        <main
          id="main-content"
          ref={mainRef}
          className={
            'tw-admin-main flex-1 min-h-0 overflow-y-auto overscroll-contain'
          }
        >
          <div
            className={
              'tw-admin-content max-w-400 m-[0_auto] p-[2rem_2rem_8rem] max-[767px]:p-[1.25rem_1rem_8rem]'
            }
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
