'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Building2,
  Check,
  ChevronDown,
  Monitor,
  PanelTop,
  ScanLine,
  ShieldCheck,
  Ticket,
  UserRoundCog,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/admin/ui/badge';
import {
  Expandable,
  ExpandableCard,
  ExpandableContent,
  ExpandableTrigger,
} from '@/components/admin/ui/expandable';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/admin/ui/select';
import {
  getScenarioData,
  parseScenario,
  scenarioHref,
  scenarios,
} from '@/lib/mpp-data';
import { cn } from '@/lib/utils';

type DemoMode = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  note: string;
  matches: (pathname: string) => boolean;
};

type ModeGroup = {
  id: string;
  label: string;
  note: string;
  modes: readonly DemoMode[];
};

const modeGroups = [
  {
    id: 'citizen',
    label: 'Warga',
    note: 'Layanan publik tanpa akses staf',
    modes: [
      {
        id: 'portal',
        label: 'Portal Warga',
        href: '/',
        icon: PanelTop,
        note: 'Informasi layanan untuk publik',
        matches: (pathname: string) =>
          pathname === '/' || pathname.startsWith('/layanan'),
      },
      {
        id: 'ticket',
        label: 'Tiket Warga',
        href: '/ticket/A-023',
        icon: Ticket,
        note: 'Lacak antrean dari HP',
        matches: (pathname: string) => pathname.startsWith('/ticket'),
      },
    ],
  },
  {
    id: 'staff-roles',
    label: 'Role petugas',
    note: 'Ruang kerja sesuai tanggung jawab',
    modes: [
      {
        id: 'operator',
        label: 'Operator Loket',
        href: '/operator',
        icon: UserRoundCog,
        note: 'Kelola meja pelayanan',
        matches: (pathname: string) => pathname.startsWith('/operator'),
      },
      {
        id: 'admin-opd',
        label: 'Admin IPP',
        href: '/admin-opd',
        icon: Building2,
        note: 'Kelola satu instansi',
        matches: (pathname: string) =>
          pathname.startsWith('/admin-opd') ||
          pathname.startsWith('/supervisor'),
      },
      {
        id: 'super-admin',
        label: 'Super Admin',
        href: '/super-admin',
        icon: ShieldCheck,
        note: 'Kelola sistem lintas IPP',
        matches: (pathname: string) =>
          pathname === '/super-admin' || pathname.startsWith('/super-admin/'),
      },
    ],
  },
  {
    id: 'shared-devices',
    label: 'Perangkat layanan',
    note: 'Layar bersama di area MPP',
    modes: [
      {
        id: 'kiosk',
        label: 'Kiosk Antrean',
        href: '/kiosk',
        icon: ScanLine,
        note: 'Warga mengambil nomor antrean',
        matches: (pathname: string) => pathname.startsWith('/kiosk'),
      },
      {
        id: 'display',
        label: 'Display TV',
        href: '/display',
        icon: Monitor,
        note: 'Layar panggilan ruang tunggu',
        matches: (pathname: string) => pathname.startsWith('/display'),
      },
    ],
  },
] as const satisfies readonly ModeGroup[];

const modes = modeGroups.flatMap<DemoMode>((group) => group.modes);

function resolveActiveMode(pathname: string) {
  return modes.find((mode) => mode.matches(pathname)) ?? modes[0];
}

export function DemoNavigator({ activePath }: { activePath?: string }) {
  const [expanded, setExpanded] = React.useState(false);
  const detectedPathname = usePathname();
  const pathname = activePath ?? detectedPathname;
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeMode = resolveActiveMode(pathname);
  const currentScenario = parseScenario(searchParams.get('scenario'));
  const scenarioData = getScenarioData(currentScenario);
  const activeIndex = modes.findIndex((mode) => mode.id === activeMode.id);
  const activeGroup =
    modeGroups.find((group) =>
      group.modes.some((mode) => mode.id === activeMode.id),
    ) ?? modeGroups[0];
  const ActiveIcon = activeMode.icon;

  React.useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  function changeScenario(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('scenario', value);
    router.push(`${detectedPathname}?${params.toString()}`);
  }

  return (
    <div
      className={cn(
        'tw-demo-root [--color-zinc-50:#f7f8fa] [--color-zinc-100:#f0f2f1] [--color-zinc-200:#d9e1df] [--color-zinc-300:#c0cbc8] [--color-zinc-400:#8a9894] [--color-zinc-500:#65706d] [--color-zinc-600:#4f5a57] [--color-zinc-700:#35413e] [--color-zinc-800:#243530] [--color-zinc-900:#1e514a] [--color-zinc-950:#143f38] scheme-light',
        'fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6',
      )}
    >
      <Expandable
        expanded={expanded}
        onToggle={() => setExpanded((value) => !value)}
      >
        <ExpandableCard
          className={cn(
            'tw-demo-panel border-[#7daaa0] bg-[radial-gradient(ellipse_at_100%_0%,rgb(220_237_234/92%),transparent_56%),linear-gradient(145deg,rgb(255_255_255/98%)_22%,rgb(244_248_247/97%))] shadow-[0_24px_68px_rgb(30_81_74/24%),inset_0_1px_0_#ffffff,inset_0_0_0_1px_rgb(255_255_255/68%)] ring-[rgb(30_81_74/18%)]',
            'overflow-hidden rounded-[1.35rem] border text-[#143f38] ring-1 backdrop-blur-xl',
            expanded ? 'w-[min(430px,calc(100vw-2rem))]' : 'w-16',
          )}
        >
          <ExpandableTrigger
            aria-label={expanded ? 'Tutup navigasi demo' : 'Buka navigasi demo'}
            className={cn(
              'tw-demo-trigger w-full min-h-16 transition-[background-color] duration-180 ring-[#75aa9e] [&:hover]:bg-[rgb(237_246_243/72%)]',
              'group flex items-center px-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset',
              expanded && 'gap-3',
            )}
          >
            <span
              className={cn(
                'tw-demo-modeIcon border border-[rgb(255_255_255/12%)] border-solid bg-[radial-gradient(ellipse_at_100%_100%,#38846f,transparent_75%),linear-gradient(135deg,#173e35,#28665d)] shadow-[0_9px_22px_rgb(40_102_93/22%),inset_0_1px_0_rgb(255_255_255/16%)]',
                'relative grid size-10 shrink-0 place-items-center rounded-xl text-white',
              )}
            >
              <ActiveIcon className="size-4.5" strokeWidth={1.8} />
              {!expanded ? (
                <span
                  className={cn(
                    'tw-demo-indicator bg-[#75aa9e]',
                    'absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white',
                  )}
                />
              ) : null}
            </span>
            <span className={cn('min-w-0 flex-1', !expanded && 'hidden')}>
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#65706d]">
                <span
                  className={cn(
                    'tw-demo-indicator bg-[#75aa9e]',
                    'size-2 rounded-full',
                  )}
                />{' '}
                {activeGroup.label} · {activeIndex + 1} dari {modes.length}
              </span>
              <span className="mt-0.5 block truncate text-sm font-semibold text-[#143f38]">
                {activeMode.label}
              </span>
            </span>
            <span
              className={cn(
                'tw-demo-chevron border-[#aac7c0] bg-[rgb(255_255_255/82%)] text-[#65706d] shadow-[inset_0_1px_0_#ffffff]',
                'size-8 place-items-center rounded-lg border',
                expanded ? 'grid' : 'hidden',
              )}
            >
              <ChevronDown
                className={cn(
                  'size-4 transition-transform',
                  expanded && 'rotate-180',
                )}
              />
            </span>
          </ExpandableTrigger>

          <ExpandableContent
            className={cn(
              'tw-demo-content border-[#7daaa0] shadow-[inset_0_1px_0_rgb(255_255_255/92%)] [scrollbar-color:#8fb2aa_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:rounded-[999px] [&::-webkit-scrollbar-thumb]:bg-[#8fb2aa] [&::-webkit-scrollbar-thumb]:bg-clip-padding',
              'max-h-[calc(100dvh-6rem)] overflow-y-auto border-t px-3 pb-3 pt-3.5',
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#143f38]">
                  Pilih tampilan demo
                </p>
                <p className="mt-0.5 text-xs text-[#65706d]">
                  Tampilan dikelompokkan sesuai penggunaan
                </p>
              </div>
              <Badge
                variant="outline"
                className={
                  'tw-demo-demoBadge border-[#8fb9af] bg-[rgb(255_255_255/76%)] text-[#28665d]'
                }
              >
                Demo
              </Badge>
            </div>

            <nav aria-label="Pilih tampilan demo" className="space-y-2">
              {modeGroups.map((group) => (
                <section
                  key={group.id}
                  aria-labelledby={`device-group-${group.id}`}
                  className={cn(
                    'tw-demo-group border border-[#c2d6d1] border-solid bg-[radial-gradient(circle_at_100%_0%,rgb(220_237_234/68%),transparent_58%)] bg-[rgb(248_251_250/92%)] shadow-[inset_0_1px_0_#ffffff,0_6px_18px_rgb(40_102_93/5%)]',
                    'rounded-2xl p-2',
                  )}
                >
                  <header className="flex items-start justify-between gap-3 px-1.5 pb-2 pt-1">
                    <div className="min-w-0">
                      <h3
                        id={`device-group-${group.id}`}
                        className="text-xs font-semibold text-[#35413e]"
                      >
                        {group.label}
                      </h3>
                      <p className="mt-0.5 truncate text-[11px] text-[#65706d]">
                        {group.note}
                      </p>
                    </div>
                    <span className="tabular shrink-0 text-[10px] text-[#8a9894]">
                      {group.modes.length} tampilan
                    </span>
                  </header>

                  <div
                    className={cn(
                      'grid gap-1',
                      group.modes.length > 1 && 'sm:grid-cols-2',
                    )}
                  >
                    {group.modes.map((mode) => {
                      const Icon = mode.icon;
                      const isActive = mode.id === activeMode.id;
                      return (
                        <Link
                          key={mode.id}
                          aria-current={isActive ? 'page' : undefined}
                          href={scenarioHref(mode.href, currentScenario)}
                          className={cn(
                            'tw-demo-modeLink border-[#d2e0dd] bg-[rgb(255_255_255/62%)] text-[#4f5a57] [transition:color_180ms_ease,background-color_180ms_ease,transform_180ms_ease,box-shadow_180ms_ease] [&:hover]:border-[#9ebfb7] [&:hover]:bg-[rgb(255_255_255/92%)] [&:hover]:text-[#143f38] [&:hover]:shadow-[0_7px_16px_rgb(40_102_93/8%)] [&:hover]:transform-[translateY(-1px)] focus-visible:[outline:2px_solid_#28665d] focus-visible:-outline-offset-2',
                            'interactive group flex min-h-14 items-center gap-3 rounded-xl border px-2.5 py-2 outline-none',
                            isActive &&
                              'tw-demo-activeMode border-[#75aa9e] bg-[linear-gradient(120deg,#ffffff,#e4f0ec)] text-[#1e514a] shadow-[0_7px_18px_rgb(40_102_93/9%),inset_0_0_0_1px_rgb(255_255_255/76%)]',
                          )}
                        >
                          <span
                            className={cn(
                              'tw-demo-itemIcon border-[#b8cfca] bg-[rgb(255_255_255/84%)] text-[#65706d]',
                              'grid size-8 shrink-0 place-items-center rounded-lg border',
                              isActive &&
                                'tw-demo-activeItemIcon border-[#28665d] bg-[linear-gradient(145deg,#1e514a,#28665d)] text-[#ffffff] shadow-[0_7px_16px_rgb(40_102_93/18%)]',
                            )}
                          >
                            <Icon className="size-4" strokeWidth={1.8} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium">
                              {mode.label}
                            </span>
                            <span
                              className={cn(
                                'tw-demo-modeNote [display:-webkit-box] overflow-hidden leading-4 [-webkit-box-orient:vertical] [-webkit-line-clamp:2]',
                                'block text-[11px] text-[#65706d]',
                              )}
                            >
                              {mode.note}
                            </span>
                          </span>
                          {isActive ? (
                            <Check
                              className="size-4 text-[#28665d]"
                              strokeWidth={2}
                            />
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </nav>

            <div
              className={cn(
                'tw-demo-scenario border-[#b8cec9]',
                'mt-3 border-t pt-3',
              )}
            >
              <label
                htmlFor="demo-scenario"
                className="mb-2 block text-xs font-medium text-[#4f5a57]"
              >
                Skenario data
              </label>
              <Select
                value={currentScenario}
                onValueChange={(value) => changeScenario(String(value))}
              >
                <SelectTrigger
                  id="demo-scenario"
                  className={cn(
                    'tw-demo-selectTrigger border-[#8fb9af] bg-[rgb(255_255_255/88%)] text-[#143f38] focus-visible:border-[#28665d] focus-visible:ring-[rgb(40_102_93/22%)]',
                    'h-10 w-full rounded-xl px-3 shadow-xs',
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  align="end"
                  className={cn(
                    'tw-demo-selectContent [--color-zinc-50:#f7f8fa] [--color-zinc-100:#f0f2f1] [--color-zinc-200:#d9e1df] [--color-zinc-300:#c0cbc8] [--color-zinc-400:#8a9894] [--color-zinc-500:#65706d] [--color-zinc-600:#4f5a57] [--color-zinc-700:#35413e] [--color-zinc-800:#243530] [--color-zinc-900:#1e514a] [--color-zinc-950:#143f38] scheme-light border-[#c8ddd7] bg-[#ffffff] text-[#143f38] ring-[rgb(30_81_74/12%)]',
                    'rounded-xl',
                  )}
                >
                  {scenarios.map((scenario) => (
                    <SelectItem
                      key={scenario.id}
                      value={scenario.id}
                      className={
                        'tw-demo-selectItem text-[#35413e] focus:bg-[#edf6f3] focus:text-[#143f38]'
                      }
                    >
                      {scenario.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div
                className={cn(
                  'tw-demo-snapshot border border-[rgb(255_255_255/76%)] border-solid bg-[linear-gradient(145deg,rgb(255_255_255/82%),rgb(220_237_234/66%))] shadow-[inset_0_1px_0_#ffffff]',
                  'mt-2 rounded-xl px-3 py-2.5',
                )}
              >
                <p className="text-[11px] font-medium leading-4 text-[#35413e]">
                  {scenarioData.description}
                </p>
                <p className="tabular mt-1 text-[10px] text-[#8a9894]">
                  Snapshot {scenarioData.updatedAt}
                </p>
              </div>
            </div>
          </ExpandableContent>
        </ExpandableCard>
      </Expandable>
    </div>
  );
}
