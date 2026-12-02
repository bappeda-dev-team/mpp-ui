'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Landmark,
  Menu,
  Search,
  X,
} from 'lucide-react';
import {
  scenarioHref,
  type Scenario,
  type getScenarioServices,
} from '@/lib/mpp-data';
import {
  isPublicNavigationActive,
  publicNavigation,
} from '@/lib/public-navigation';
import { matchesServiceQuery } from '@/lib/service-search';

const visitSteps = [
  {
    title: 'Pilih layanan, siapkan dokumen',
    description:
      'Periksa persyaratan, biaya, serta lokasi loket layanan yang Anda butuhkan. Bawa dokumen asli dan salinan sesuai ketentuan.',
    href: '/layanan',
    linkLabel: 'Periksa persyaratan',
  },
  {
    title: 'Datang dan ambil nomor antrean',
    description:
      'Setibanya di gedung MPP, pilih layanan di kiosk dan simpan tiket Anda. Minta bantuan petugas jika membutuhkan pendampingan.',
    href: '/#kunjungan',
    linkLabel: 'Lihat lokasi dan jam buka',
  },
  {
    title: 'Pantau giliran, menuju loket',
    description:
      'Pindai QR pada tiket untuk memantau giliran dari HP. Saat nomor dipanggil, menuju loket yang tertera dan tunjukkan dokumen Anda.',
    href: '/#antrean',
    linkLabel: 'Pelajari cara memantau',
  },
];

export function GuideSteps({ scenario }: { scenario: Scenario }) {
  const [expandedIndex, setExpandedIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      className={
        'tw-home-steps mt-8 [&_h3]:flex-1 [&_h3]:text-[13px] [&_h3]:font-semibold [&_h3]:tracking-[-0.015em] max-[767px]:[&_h3]:text-[12px]'
      }
    >
      {visitSteps.map((step, index) => {
        const isExpanded = expandedIndex === index;
        const panelId = `visit-step-panel-${index + 1}`;

        return (
          <motion.div
            layout
            transition={transition}
            className={'tw-home-step border-b border-b-(--home-line)'}
            key={step.title}
          >
            <button
              type="button"
              className={
                'tw-home-stepTrigger w-full p-0 border-0 bg-transparent flex items-center text-left gap-4 cursor-pointer min-h-21 [&_>_svg]:w-4 [&_>_svg]:h-4 [&_>_svg]:transition-[transform] [&_>_svg]:duration-320 [&_>_svg]:ease-[cubic-bezier(0.22,1,0.36,1)] max-[767px]:gap-3'
              }
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() => setExpandedIndex(isExpanded ? -1 : index)}
            >
              <span
                className={
                  "tw-home-stepNumber shrink-0 w-8.5 h-8.5 border border-(--home-line) border-solid rounded-[50%] grid place-items-center text-[12px] text-(--home-muted) [.tw-home-stepTrigger[aria-expanded='true']_&]:bg-(--home-accent) [.tw-home-stepTrigger[aria-expanded='true']_&]:border-(--home-accent) [.tw-home-stepTrigger[aria-expanded='true']_&]:text-white"
                }
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <ChevronDown
                aria-hidden="true"
                className={
                  isExpanded
                    ? 'tw-home-stepChevronOpen transform-[rotate(180deg)]'
                    : undefined
                }
              />
            </button>
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.section
                  id={panelId}
                  aria-label={step.title}
                  initial={
                    prefersReducedMotion ? false : { height: 0, opacity: 0 }
                  }
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={
                    prefersReducedMotion ? undefined : { height: 0, opacity: 0 }
                  }
                  transition={transition}
                  className={'tw-home-stepPanel overflow-hidden'}
                >
                  <div
                    className={
                      'tw-home-stepBody p-[0_26px_24px_50px] [&_p]:text-[14px] [&_p]:leading-[1.9] [&_p]:text-(--home-muted) [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2.25 [&_a]:min-h-10 [&_a]:mt-2.5 [&_a]:text-[12px] [&_a]:font-[550] [&_a]:text-(--home-accent) [&_a_svg]:w-3.5 [&_a_svg]:h-3.5 max-[767px]:pl-11.5'
                    }
                  >
                    <p>{step.description}</p>
                    <Link href={scenarioHref(step.href, scenario)}>
                      {step.linkLabel} <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

export function PublicFooter({
  scenario,
  label,
}: {
  scenario: Scenario;
  label: string;
}) {
  return (
    <footer
      className={
        'tw-home-footer border-t border-t-(--home-line) p-[28px_0_40px] [&_>_div]:grid [&_>_div]:grid-cols-[1fr_auto] [&_>_div]:items-center [&_>_div]:gap-[12px_24px] [&_p]:text-[12px] [&_p]:text-(--home-muted) [&_>_div_>_span]:col-span-full [&_>_div_>_span]:text-(--home-muted) [&_>_div_>_span]:text-[12px] max-[767px]:[&_>_div]:grid-cols-[1fr] max-[767px]:[&_>_div_>_span]:leading-[1.8]'
      }
    >
      <div
        className={
          'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'
        }
      >
        <Link
          href={scenarioHref('/', scenario)}
          className={
            'tw-home-footerBrand flex items-center gap-2.75 text-[12px] font-semibold'
          }
        >
          <Landmark aria-hidden="true" />
          MPP Kabupaten Ponorogo
        </Link>
        <p>Portal pelayanan warga</p>
        <span>Snapshot “{label}”. Bukan layanan pemerintah sebenarnya.</span>
      </div>
    </footer>
  );
}

export function HomeHeader({ scenario }: { scenario: Scenario }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [menuOpen]);
  return (
    <header
      className={
        'tw-home-header fixed z-30 top-5.5 left-[50%] transform-[translateX(-50%)] w-[min(1160px,calc(100%-64px))] h-18 p-[10px_12px_10px_17px] flex items-center justify-between gap-6 border border-[#ffffffd9] border-solid rounded-[50px] bg-(image:--home-floating-gradient) text-(--home-ink) shadow-[0_8px_32px_#28665d14,inset_0_1px_0_#ffffffa8] backdrop-blur-[14px] max-[1050px]:gap-3 max-[767px]:top-3 max-[767px]:w-[calc(100%-24px)] max-[767px]:h-16 max-[767px]:gap-2 max-[767px]:p-[8px_10px]'
      }
    >
      <Link
        href={scenarioHref('/', scenario)}
        className={
          'tw-home-brand flex items-center gap-2.75 shrink-0 [&_strong]:block [&_strong]:text-[12px] [&_strong]:tracking-[-0.025em] [&_strong]:font-[650] [&_small]:block [&_small]:mt-0.75 [&_small]:text-[10px] [&_small]:text-(--home-muted) max-[767px]:gap-2 max-[767px]:[&_strong]:text-[10px] max-[767px]:[&_small]:text-[9px] max-[380px]:[&_small]:hidden max-[380px]:[&_strong]:max-w-22 max-[380px]:[&_strong]:leading-normal max-[380px]:gap-1.5'
        }
      >
        <span
          className={
            'tw-home-brandIcon w-10.5 h-10.5 grid place-items-center bg-(image:--home-gradient) rounded-[50%] text-white [&_svg]:w-5.5 [&_svg]:h-5.5 max-[767px]:h-9 max-[767px]:w-9 max-[767px]:[&_svg]:w-4.75 max-[767px]:[&_svg]:h-4.75 max-[380px]:w-8 max-[380px]:h-8'
          }
        >
          <Landmark aria-hidden="true" />
        </span>
        <span>
          <strong>MPP Kabupaten Ponorogo</strong>
          <small>Portal pelayanan warga</small>
        </span>
      </Link>
      <nav
        aria-label="Navigasi utama"
        className={
          'tw-home-desktopNav flex items-center gap-2 [&_a]:p-[12px_15px] [&_a]:text-[12px] [&_a]:text-(--home-muted) [&_a]:rounded-[30px] [&_a:hover]:bg-[#e4f0ec] [&_a:hover]:text-(--home-accent) [&_a[aria-current]]:bg-[#e4f0ec] [&_a[aria-current]]:text-(--home-accent) max-[1050px]:gap-0 max-[1050px]:[&_a]:px-3 max-[767px]:hidden'
        }
      >
        {publicNavigation.map((item) => (
          <Link
            key={item.href}
            href={scenarioHref(item.href, scenario)}
            aria-current={
              isPublicNavigationActive(pathname, item) ? 'page' : undefined
            }
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div
        className={
          'tw-home-headerActions flex items-center gap-2 max-[380px]:gap-0.75'
        }
      >
        <Link
          href={scenarioHref('/login', scenario)}
          className="interactive inline-flex h-10 items-center rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 shadow-sm hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 sm:px-4 sm:text-sm"
        >
          Masuk
        </Link>
        <Link
          href={scenarioHref('/#antrean', scenario)}
          className={
            'tw-home-headerCta inline-flex items-center justify-center gap-3.5 min-h-11.5 p-[0_22px] rounded-[30px] bg-(image:--home-gradient) text-[#fafcf5] text-[12px] font-semibold whitespace-nowrap [&_svg]:w-4 [&_svg]:h-4 [&:hover]:bg-(image:--home-gradient-hover) [&:hover]:transform-[translateY(-1px)] active:transform-[translateY(1px)] max-[767px]:min-h-10 max-[767px]:px-3.5 max-[767px]:text-[10px] max-[767px]:[&_svg]:hidden max-[380px]:px-2.5'
          }
        >
          Cek antrean <ArrowUpRight aria-hidden="true" />
        </Link>
        <button
          ref={menuButton}
          type="button"
          className={
            'tw-home-menuButton hidden max-[767px]:grid max-[767px]:place-items-center max-[767px]:w-10 max-[767px]:h-10 max-[767px]:rounded-[50%] max-[767px]:cursor-pointer max-[767px]:[&:hover]:bg-(--home-accent-soft)'
          }
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          aria-controls="home-mobile-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
      {menuOpen && (
        <nav
          id="home-mobile-nav"
          aria-label="Navigasi seluler"
          className={
            'tw-home-mobileNav hidden max-[767px]:grid max-[767px]:absolute max-[767px]:inset-[calc(100%+10px)_0_auto] max-[767px]:bg-(image:--home-floating-gradient) max-[767px]:p-3.5 max-[767px]:border max-[767px]:border-(--home-line) max-[767px]:border-solid max-[767px]:rounded-[20px] max-[767px]:shadow-[0_15px_30px_#28665d20] max-[767px]:[&_a]:flex max-[767px]:[&_a]:justify-between max-[767px]:[&_a]:items-center max-[767px]:[&_a]:p-3.75 max-[767px]:[&_a]:text-[14px] max-[767px]:[&_a]:rounded-[12px] max-[767px]:[&_a:hover]:bg-(--home-accent-soft) max-[767px]:[&_a[aria-current]]:bg-(--home-accent-soft)'
          }
        >
          {publicNavigation.map((item) => (
            <Link
              key={item.href}
              href={scenarioHref(item.href, scenario)}
              aria-current={
                isPublicNavigationActive(pathname, item) ? 'page' : undefined
              }
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function HomeHero({
  scenario,
  services,
  notice,
}: {
  notice?: { label: string; detail: string };
  scenario: Scenario;
  services: ReturnType<typeof getScenarioServices>;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.055]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = services.filter((service) =>
    matchesServiceQuery(service, query),
  );

  return (
    <section
      id="beranda"
      ref={ref}
      className={
        'tw-home-hero min-h-[max(680px,100dvh)] relative isolate flex flex-col items-center p-[140px_24px_142px] text-(--home-ink) [&_h1]:text-[clamp(56px,6vw,80px)] [&_h1]:font-[550] [&_h1]:leading-[1.04] [&_h1]:tracking-[-0.065em] min-[1600px]:pt-45 max-[767px]:min-h-[max(680px,100dvh)] max-[767px]:p-[130px_20px_155px] max-[767px]:[&_h1]:text-[clamp(52px,11.7vw,76px)] max-[380px]:[&_h1]:text-[44px]'
      }
      aria-labelledby="hero-heading"
    >
      <div
        className={
          'tw-home-heroBackdrop absolute inset-0 z-[-1] overflow-hidden bg-[#dce8e4]'
        }
      >
        <motion.div
          className={
            'tw-home-heroLandscape absolute inset-0 motion-reduce:transform-none!'
          }
          style={reduce ? undefined : { y, scale }}
        >
          <Image
            src="/images/ponorogo-landscape.avif"
            alt=""
            fill
            priority
            unoptimized
            className={
              'tw-home-landscapeImage object-cover object-[center_60%] max-[767px]:object-[56%_center]'
            }
          />
        </motion.div>
        <div
          className={
            "tw-home-heroShade absolute inset-0 bg-[linear-gradient(180deg,#f7f8fa45_0%,#f7f8fa8a_22%,#f7f8fa6d_41%,transparent_66%,#153b366b_100%)] max-[767px]:bg-[linear-gradient(180deg,#f7f8fa63,#f7f8fa99_24%,#f7f8fa80_46%,transparent_72%,#153b3680)] [.tw-home-heroDark_&::after]:content-[''] [.tw-home-heroDark_&::after]:absolute [.tw-home-heroDark_&::after]:inset-0 [.tw-home-heroDark_&::after]:bg-[rgba(0,0,0,0.5)]"
          }
        />
      </div>
      <div
        className={
          'tw-home-heroContent w-[min(740px,100%)] relative z-1 text-center [&_>_p]:text-[15px] [&_>_p]:font-[450] [&_>_p]:leading-[1.85] [&_>_p]:mt-5.25 [&_>_p]:text-[#243b37] max-[767px]:[&_>_p]:text-[13px] max-[767px]:[&_>_p]:leading-[1.85] max-[767px]:[&_>_p]:mt-5.25 motion-safe:animate-[hero-arrive_800ms_cubic-bezier(0.16,1,0.3,1)_both] max-[380px]:[&_>_p]:text-[12px] [.tw-home-heroDark_&_>_p]:text-[#f1f5f3]'
        }
      >
        <span
          className={
            'tw-home-heroEyebrow block text-[10px] font-[650] tracking-[0.17em] mb-5.5 max-[767px]:text-[8px] max-[767px]:tracking-[0.12em] max-[767px]:mb-6 in-[.tw-home-heroDark]:text-white'
          }
        >
          MAL PELAYANAN PUBLIK KABUPATEN PONOROGO
        </span>
        <h1 id="hero-heading">
          Lebih dekat.
          <br />
          Lebih mudah.
        </h1>
        <p>
          Satu tempat untuk berbagai keperluan Anda.
          <br />
          Siapkan urusan dari rumah, datang dengan tenang.
        </p>
        <search
          aria-label="Cari layanan publik"
          className={
            'tw-home-searchArea w-[min(565px,100%)] m-[29px_auto_0] relative z-2 text-left max-[767px]:mt-6.5'
          }
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setOpen(false);
          }}
        >
          <form
            action="/layanan"
            method="get"
            className={
              'tw-home-heroSearch flex items-center gap-3 p-[7px_7px_7px_20px] bg-(image:--home-floating-gradient) border border-[#ffffff] border-solid rounded-[40px] shadow-[0_12px_36px_#28665d18,inset_0_1px_0_#ffffffbf] text-(--home-muted) [&_input]:min-w-0 [&_input]:w-full [&_input]:h-11 [&_input]:text-[12px] [&_input]:bg-transparent [&_input]:text-(--home-ink) [&_input]:[outline:none] [&_input::placeholder]:text-(--home-muted) [&_input::placeholder]:opacity-[1] focus-within:[outline:3px_solid_var(--home-accent)] focus-within:outline-offset-[3px] [&_button]:min-h-11 [&_button]:flex [&_button]:items-center [&_button]:justify-center [&_button]:gap-3.5 [&_button]:p-[0_21px] [&_button]:bg-(image:--home-gradient) [&_button]:text-white [&_button]:rounded-[28px] [&_button]:text-[12px] [&_button]:font-[550] [&_button]:whitespace-nowrap [&_button]:cursor-pointer [&_button:hover]:bg-(image:--home-gradient-hover) [&_button_svg]:w-4 [&_button:active]:transform-[translateY(1px)] max-[767px]:gap-2 max-[767px]:p-[6px_6px_6px_15px] max-[767px]:[&_>_svg]:w-4.25 max-[767px]:[&_>_svg]:h-4.25 max-[767px]:[&_input]:text-[16px] max-[767px]:[&_input]:h-10.5 max-[767px]:[&_button]:px-3.75 max-[767px]:[&_button]:min-h-10.5 max-[767px]:[&_button]:gap-2 max-[767px]:[&_button]:text-[12px] max-[767px]:[&_button_svg]:hidden max-[380px]:[&_input]:text-[12px] max-[380px]:[&_button]:px-3'
            }
          >
            <input type="hidden" name="scenario" value={scenario} />
            <Search aria-hidden="true" />
            <label
              htmlFor="home-service-search"
              className={
                'tw-home-srOnly absolute w-px h-px p-0 -m-px overflow-hidden [clip:rect(0,0,0,0)] whitespace-nowrap border-0'
              }
            >
              Layanan apa yang Anda butuhkan?
            </label>
            <input
              ref={input}
              id="home-service-search"
              name="query"
              type="search"
              autoComplete="off"
              onKeyDown={(event) => {
                if (event.key === 'Escape') setOpen(false);
              }}
              placeholder="Cari layanan..."
              value={query}
              aria-controls={open ? 'home-search-results' : undefined}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => {
                if (query) setOpen(true);
              }}
            />
            <Link href="/myko">
              <button type="button" >
                Cari layanan <ArrowRight aria-hidden="true" />
              </button>
            </Link>
          </form>
          {open && (
            <div
              id="home-search-results"
              className={
                'tw-home-searchResults absolute inset-[calc(100%+12px)_0_auto] max-h-[min(370px,45dvh)] overflow-y-auto border border-(--home-line) border-solid rounded-[20px] p-2 bg-(image:--home-floating-gradient) text-(--home-ink) shadow-[0_24px_50px_#163c3526,inset_0_1px_0_var(--home-highlight)] [&_ul]:list-none [&_ul]:p-0 [&_ul]:m-0 [&_li_a]:flex [&_li_a]:items-center [&_li_a]:justify-between [&_li_a]:gap-3.75 [&_li_a]:p-3.5 [&_li_a]:rounded-[12px] [&_li_a:hover]:bg-(--home-soft) [&_strong]:block [&_strong]:text-[13px] [&_strong]:font-semibold [&_small]:block [&_small]:mt-1.25 [&_small]:text-[12px] [&_small]:text-(--home-muted)'
              }
            >
              <div
                className={
                  'tw-home-resultsHeader flex items-center justify-between p-[2px_8px_2px_14px] text-[12px] text-(--home-muted) [&_button]:grid [&_button]:place-items-center [&_button]:min-w-10 [&_button]:min-h-10 [&_button]:rounded-[50%] [&_button]:cursor-pointer [&_button:hover]:bg-(--home-soft)'
                }
              >
                <output aria-live="polite">
                  {results.length
                    ? `${results.length} layanan ${query.trim() ? 'ditemukan' : 'tersedia'}`
                    : 'Layanan belum ditemukan'}
                </output>
                <button
                  type="button"
                  aria-label="Tutup hasil pencarian"
                  onClick={() => {
                    input.current?.focus();
                    setOpen(false);
                  }}
                >
                  <X />
                </button>
              </div>
              {results.length ? (
                <ul>
                  {results.map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={scenarioHref(
                          `/layanan?query=${encodeURIComponent(service.name)}`,
                          scenario,
                        )}
                      >
                        <span>
                          <strong>{service.name}</strong>
                          <small>
                            {service.agency} · {service.zone}
                          </small>
                        </span>
                        <ArrowUpRight aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div
                  className={
                    'tw-home-emptySearch p-[10px_14px_20px] text-[13px] leading-[1.7] [&_a]:flex [&_a]:items-center [&_a]:gap-3 [&_a]:mt-3.5 [&_a]:font-semibold [&_a]:text-(--home-accent)'
                  }
                >
                  <p>Coba kata lain seperti “KTP”, “KK”, atau “BPJS”.</p>
                  <Link href={scenarioHref('/layanan', scenario)}>
                    Lihat direktori layanan <ArrowRight aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </search>
        <div
          className={
            'tw-home-heroShortcuts flex justify-center gap-4 items-center mt-3.25 text-[#173e38] text-[12px] [&_span]:text-[#3f645e] [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-9 [&_a]:underline [&_a]:decoration-[#28665d80] [&_a]:underline-offset-4 [&_a:hover]:text-(--home-accent-hover) [&_a:hover]:decoration-2 max-[767px]:gap-3 max-[767px]:text-[10px] max-[767px]:mt-3 max-[380px]:gap-2.5 max-[380px]:text-[10px] w-fit mx-auto p-[0_14px] rounded-[28px] bg-[linear-gradient(120deg,#f7f8faf2,#e9f1edeb)] max-[767px]:px-3'
          }
        >
          <span>Sering dicari:</span>
          <Link href={scenarioHref('/layanan?query=KTP-el', scenario)}>
            KTP-el
          </Link>
          <Link
            href={scenarioHref('/layanan?query=Kartu%20Keluarga', scenario)}
          >
            Kartu Keluarga
          </Link>
          <Link href={scenarioHref('/layanan?query=Izin%20usaha', scenario)}>
            Izin usaha
          </Link>
        </div>
      </div>
      {notice && (
        <a
          href="#antrean"
          className={
            'tw-home-heroNotice absolute bottom-24.5 left-[50%] transform-[translateX(-50%)] w-[min(565px,calc(100%-40px))] flex items-center gap-3.5 p-[15px_20px] rounded-[20px] bg-[linear-gradient(120deg,#fffcf7,#f3e5df)] border border-[#e6c89f] border-solid text-[#6b381d] z-1 [&_>_span]:flex-1 [&_strong]:block [&_strong]:text-[13px] [&_strong]:font-[650] [&_small]:block [&_small]:text-[11px] [&_small]:mt-1.25 max-[380px]:gap-2.5 max-[380px]:p-[12px_14px] max-[380px]:bottom-25 max-[380px]:[&_strong]:text-[12px] max-[380px]:[&_small]:text-[10px]'
          }
        >
          <AlertCircle aria-hidden="true" />
          <span>
            <strong>{notice.label}</strong>
            <small>{notice.detail}</small>
          </span>
          <ArrowRight aria-hidden="true" />
        </a>
      )}
      <a
        href="#layanan"
        className={
          'tw-home-heroExplore absolute bottom-8.5 left-[50%] transform-[translateX(-50%)] flex items-center justify-center gap-4.5 text-white p-[12px_18px] border border-[#ffffff85] border-solid rounded-[30px] bg-[linear-gradient(115deg,#143f38d9,#28665dc4)] shadow-[0_12px_28px_#123c3533] text-[12px] [&:hover]:bg-[#1e514ae8] [&_svg]:w-4 [&_svg]:h-4 max-[767px]:bottom-8.25 max-[767px]:min-h-11'
        }
      >
        Jelajahi layanan <ArrowDown aria-hidden="true" />
      </a>
      <span
        className={
          'tw-home-heroCaption absolute left-12 bottom-12.25 text-white text-[12px] [text-shadow:0_1px_6px_#162110] max-[767px]:hidden in-[.tw-home-heroDark]:text-white in-[.tw-home-heroDark]:[text-shadow:0_1px_8px_#0000008c]'
        }
      >
        Untuk setiap warga, di setiap langkah.
      </span>
    </section>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduce ? undefined : { y: [18, 0] }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
