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
import styles from './shell.module.css';

export default function AuthenticatedShell({
  children,
  workspace = 'super-admin',
}: {
  children: ReactNode;
  workspace?: AdminWorkspace;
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
    <div className={`admin-dashboard ${styles.shell}`}>
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        workspace={workspace}
      />
      <div
        ref={workspaceRef}
        className={styles.workspace}
        inert={mobileOpen || undefined}
      >
        <Topbar
          sidebarOpen={sidebarOpen}
          onExpandSidebar={() => setSidebarOpen(true)}
          onOpenMobile={() => setMobileOpen(true)}
          workspace={workspace}
        />
        <main id="main-content" ref={mainRef} className={styles.main}>
          <div className={styles.content}>{children}</div>
        </main>
      </div>
    </div>
  );
}
