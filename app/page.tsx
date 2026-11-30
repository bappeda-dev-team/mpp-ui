import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Clock3,
  FileCheck2,
  HeartHandshake,
  Landmark,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import {
  GuideSteps,
  HomeHeader,
  HomeHero,
  PublicFooter,
  Reveal,
} from '@/components/home-experience';
import {
  agencies,
  getScenarioData,
  getScenarioServices,
  popularServices,
  scenarioHref,
} from '@/lib/mpp-data';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const query = await searchParams;
  const scenario = getScenarioData(query.scenario);
  const services = getScenarioServices(scenario.id);
  const icons = [FileCheck2, Users, Building2, Landmark];

  return (
    <div
      className={
        'tw-home-home scheme-light bg-(--home-bg) text-(--home-ink) overflow-clip [&_svg]:w-5 [&_svg]:h-5 [&_svg]:stroke-[1.7] [&_svg]:shrink-0 [&_a]:[-webkit-tap-highlight-color:transparent] [&_button]:[-webkit-tap-highlight-color:transparent] [&_summary]:[-webkit-tap-highlight-color:transparent] [&_a]:[transition:background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease,transform_220ms_ease] [&_button]:[transition:background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease,transform_220ms_ease] **:focus-visible:[outline:3px_solid_var(--home-accent)] **:focus-visible:outline-offset-4 [&_section[id]]:scroll-mt-28.5 [&_h2]:text-[clamp(30px,3.5vw,46px)] [&_h2]:leading-[1.16] [&_h2]:tracking-[-0.055em] [&_h2]:font-[550] [&_h2]:text-balance max-[767px]:[&_h2]:text-[33px] motion-reduce:**:animate-none! motion-reduce:**:transition-none! motion-reduce:[&_*::before]:animate-none! motion-reduce:[&_*::before]:transition-none! motion-reduce:[&_*::after]:animate-none! motion-reduce:[&_*::after]:transition-none!'
      }
    >
      <HomeHeader scenario={scenario.id} />
      <main id="main-content">
        <HomeHero
          scenario={scenario.id}
          services={services}
          notice={
            scenario.system.tone === 'warning' ||
            scenario.system.tone === 'danger'
              ? scenario.system
              : undefined
          }
        />
        <section
          className={
            'tw-home-statusStrip border-b border-b-(--home-line) [&_>_div]:grid [&_>_div]:grid-cols-[1.5fr_1fr_1fr] [&_>_div]:items-center [&_>_div]:min-h-28 [&_>_div]:gap-10 max-[1050px]:[&_>_div]:gap-5.5 max-[1050px]:[&_>_div]:grid-cols-[1.4fr_1fr_1fr] max-[767px]:[&_>_div]:grid-cols-[1fr_1fr] max-[767px]:[&_>_div]:py-6.25 max-[767px]:[&_>_div]:gap-[25px_16px]'
          }
          aria-label="Informasi operasional"
        >
          <div
            className={
              'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'
            }
          >
            <div
              className={
                'tw-home-statusLabel flex items-center gap-3.25 [&_strong]:text-[13px] [&_strong]:font-semibold [&_strong]:block [&_div_>_span]:block [&_div_>_span]:text-[12px] [&_div_>_span]:text-(--home-muted) [&_div_>_span]:mt-1.5 max-[767px]:col-span-full max-[767px]:p-[0_6px_22px] max-[767px]:border-b max-[767px]:border-b-(--home-line)'
              }
              data-tone={scenario.system.tone}
            >
              <span
                className={
                  "tw-home-statusDot w-2 h-2 shrink-0 bg-[#4b8d81] rounded-[50%] shadow-[0_0_0_5px_#4b8d8114] [.tw-home-statusLabel[data-tone='warning']_&]:bg-[#97503d] [.tw-home-statusLabel[data-tone='warning']_&]:shadow-[0_0_0_5px_#97503d15] [.tw-home-statusLabel[data-tone='priority']_&]:bg-[#97503d] [.tw-home-statusLabel[data-tone='priority']_&]:shadow-[0_0_0_5px_#97503d15] [.tw-home-statusLabel[data-tone='danger']_&]:bg-[#bf3838] [.tw-home-statusLabel[data-tone='danger']_&]:shadow-[0_0_0_5px_#bf383815]"
                }
              />
              <div>
                <strong>{scenario.system.label}</strong>
                <span>{scenario.system.detail}</span>
              </div>
            </div>
            <div
              className={
                'tw-home-quickInfo flex items-center gap-3.5 text-[12px] text-(--home-muted) pl-8 border-l border-l-(--home-line) [&_strong]:flex [&_strong]:items-center [&_strong]:gap-2 [&_strong]:mt-1.25 [&_strong]:text-(--home-ink) [&_strong]:font-[550] [&_strong]:text-[12px] [&_strong_svg]:h-3.25 [&_strong_svg]:w-3.25 max-[1050px]:pl-5 max-[767px]:border-0 max-[767px]:pl-0 max-[767px]:gap-2.5 max-[767px]:[&_strong]:text-[12px]'
              }
            >
              <Clock3 aria-hidden="true" />
              <span>
                Senin-Kamis<strong>08.00-15.30 WIB</strong>
              </span>
            </div>
            <a
              href="#kunjungan"
              className={
                'tw-home-quickInfo flex items-center gap-3.5 text-[12px] text-(--home-muted) pl-8 border-l border-l-(--home-line) [&_strong]:flex [&_strong]:items-center [&_strong]:gap-2 [&_strong]:mt-1.25 [&_strong]:text-(--home-ink) [&_strong]:font-[550] [&_strong]:text-[12px] [&_strong_svg]:h-3.25 [&_strong_svg]:w-3.25 max-[1050px]:pl-5 max-[767px]:border-0 max-[767px]:pl-0 max-[767px]:gap-2.5 max-[767px]:[&_strong]:text-[12px]'
              }
            >
              <MapPin aria-hidden="true" />
              <span>
                Gedung MPP
                <strong>
                  Lantai 1-2 <ArrowUpRight aria-hidden="true" />
                </strong>
              </span>
            </a>
          </div>
        </section>
        <section
          id="layanan"
          className={`${'tw-home-section py-26 max-[767px]:py-17'} ${'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'}`}
          aria-labelledby="services-heading"
        >
          <Reveal>
            <div
              className={
                'tw-home-sectionIntro text-center mb-11 [&_>_p]:text-[14px] [&_>_p]:leading-[1.8] [&_>_p]:text-(--home-muted) [&_>_p]:mt-4.25 max-[767px]:text-left max-[767px]:mb-7 max-[767px]:[&_>_p]:text-[13px] max-[767px]:[&_>_p]:mt-3.75'
              }
            >
              <span
                className={
                  'tw-home-eyebrow block text-(--home-accent) text-[12px] tracking-[0.14em] font-semibold mb-4.5 max-[767px]:text-[10px]'
                }
              >
                MULAI DARI KEBUTUHAN ANDA
              </span>
              <h2 id="services-heading">Ada yang bisa kami bantu?</h2>
              <p>
                Temukan layanan dan siapkan persyaratannya sebelum berangkat.
              </p>
            </div>
          </Reveal>
          <div
            className={
              'tw-home-serviceGrid grid grid-cols-4 gap-4 [&_>_div]:flex max-[1050px]:grid-cols-2 max-[767px]:gap-3 max-[380px]:grid-cols-[1fr]'
            }
          >
            {popularServices.map((item, index) => {
              const service = services.find(
                (entry) => entry.slug === item.slug,
              )!;
              const Icon = icons[index];
              return (
                <Reveal key={service.slug} delay={index * 0.04}>
                  <Link
                    href={scenarioHref(
                      `/layanan?query=${encodeURIComponent(service.name)}`,
                      scenario.id,
                    )}
                    className={`${'tw-home-serviceCard flex flex-col w-full p-6 border border-(--home-line) border-solid rounded-[20px] bg-(image:--home-card-gradient) shadow-[inset_0_1px_0_var(--home-highlight)] min-h-68.5 [&:hover]:border-[#99beb5] [&:hover]:shadow-[inset_0_1px_0_var(--home-highlight),0_14px_30px_#28665d12] [&:hover]:transform-[translateY(-5px)] active:transform-[translateY(1px)] [&_h3]:text-[17px] [&_h3]:leading-normal [&_h3]:font-semibold [&_h3]:tracking-[-0.035em] [&_p]:text-[12px] [&_p]:leading-[1.6] [&_p]:text-(--home-muted) [&_p]:m-[9px_0_24px] [&_p_span]:px-1 max-[1050px]:min-h-61.25 max-[767px]:p-4.5 max-[767px]:min-h-64.5 max-[767px]:[&_h3]:text-[15px] max-[767px]:[&_p]:text-[12px] max-[380px]:min-h-59.5 motion-reduce:[&:hover]:transform-none'} ${index === 0 ? 'tw-home-serviceCardFeatured bg-(image:--home-gradient) border-[#28604f] text-[#ffffff] shadow-[inset_0_1px_0_#ffffff24,0_8px_24px_#173e3514] [&:hover]:bg-(image:--home-gradient-hover) [&:hover]:border-[#387b67] [.tw-home-serviceCard&_p]:text-[#d5e8e0]' : ''}`}
                  >
                    <div
                      className={
                        'tw-home-cardTop flex items-center justify-between mb-7.5 text-(--home-muted) [&_>_svg]:h-4.25 [&_>_svg]:w-4.25 in-[.tw-home-serviceCardFeatured]:text-[#d5e8e0] max-[767px]:mb-6.25'
                      }
                    >
                      <span
                        className={
                          'tw-home-serviceIcon grid place-items-center w-10.75 h-10.75 rounded-[50%] bg-[linear-gradient(145deg,var(--home-surface),var(--home-tint))] text-(--home-ink) in-[.tw-home-serviceCardFeatured]:text-[#ffffff] in-[.tw-home-serviceCardFeatured]:bg-[linear-gradient(145deg,#ffffff26,#ffffff0d)] in-[.tw-home-serviceCardFeatured]:shadow-[inset_0_1px_0_#ffffff30] max-[767px]:h-9.5 max-[767px]:w-9.5'
                        }
                      >
                        <Icon aria-hidden="true" />
                      </span>
                      <span
                        className={
                          'tw-home-previewLabel p-[6px_9px] rounded-[8px] bg-(--home-accent-soft) text-(--home-accent-hover) text-[10px] font-[650] in-[.tw-home-serviceCardFeatured]:bg-[#ffffff17] in-[.tw-home-serviceCardFeatured]:text-[#ffffff]'
                        }
                      >
                        Populer
                      </span>
                    </div>
                    <span
                      className={
                        'tw-home-agencyLabel in-[.tw-home-serviceCardFeatured]:text-[#d5e8e0] text-(--home-muted) text-[12px] mb-1.75'
                      }
                    >
                      {service.agency}
                    </span>
                    <h3>{service.name}</h3>
                    <p>
                      {service.requirement.length} persyaratan <span>·</span>{' '}
                      {service.fee}
                    </p>
                    <span
                      className={
                        'tw-home-cardAction text-[12px] font-[550] mt-auto flex items-center justify-between [&_svg]:w-4 [&_svg]:h-4 max-[767px]:text-[12px] max-[767px]:gap-1.5'
                      }
                    >
                      Buka di direktori <ArrowRight aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <Link
            href={scenarioHref('/layanan', scenario.id)}
            className={
              'tw-home-directoryLink flex items-center justify-center gap-3 w-fit m-[29px_auto_0] text-[12px] font-[550] p-[10px_4px] [&:hover]:text-(--home-accent)'
            }
          >
            Buka direktori layanan <ArrowRight aria-hidden="true" />
          </Link>
        </section>
        <section
          id="panduan"
          className={'tw-home-guideSection py-21.5 max-[767px]:py-13.5'}
          aria-labelledby="guide-heading"
        >
          <div
            className={`${'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'} ${'tw-home-guideGrid grid grid-cols-[1fr_1fr] items-stretch gap-19.5 max-[1050px]:gap-10.5 max-[767px]:grid-cols-[1fr] max-[767px]:gap-8.75'}`}
          >
            <Reveal
              className={
                'tw-home-guidePhoto relative min-h-150 rounded-3xl overflow-hidden max-[767px]:min-h-85 max-[767px]:aspect-[1.2]'
              }
            >
              <Image
                src="/images/mpp-service-hall.webp"
                alt="Ruang pelayanan MPP dengan tempat duduk warga dan petugas di loket"
                fill
                sizes="(max-width: 767px) 100vw, 48vw"
                className={'tw-home-hallImage object-cover object-[45%_center]'}
              />
            </Reveal>
            <div
              className={
                'tw-home-guideContent py-3 [&_h2]:text-[clamp(30px,3.4vw,43px)] [&_>_div_>_p]:mt-5 [&_>_div_>_p]:text-[14px] [&_>_div_>_p]:text-(--home-muted) [&_>_div_>_p]:leading-[1.9] max-[767px]:p-0 max-[767px]:[&_>_div_>_p]:text-[13px]'
              }
            >
              <Reveal>
                <h2 id="guide-heading">
                  Datang lebih siap.
                  <br />
                  Pulang lebih tenang.
                </h2>
                <p>Urus keperluan Anda dalam tiga langkah sederhana.</p>
              </Reveal>
              <GuideSteps scenario={scenario.id} />
              <Link
                href={scenarioHref('/panduan-kunjungan', scenario.id)}
                className={
                  'tw-home-sectionPageLink inline-flex items-center gap-3 min-h-11.5 mt-6 p-[0_20px] border border-[#b6d1ca] border-solid rounded-[30px] bg-(image:--home-floating-gradient) text-(--home-accent-hover) shadow-[inset_0_1px_0_var(--home-highlight)] text-[12px] font-semibold [&:hover]:border-[#82afa5] [&:hover]:transform-[translateY(-2px)] [&_svg]:w-4 [&_svg]:h-4'
                }
              >
                Baca panduan lengkap <ArrowRight aria-hidden="true" />
              </Link>
              <div
                className={
                  'tw-home-assistance flex items-start gap-3.25 pt-6.25 text-(--home-muted) [&_p]:m-0! [&_p]:text-[12px]! [&_p]:leading-[1.8]!'
                }
              >
                <HeartHandshake aria-hidden="true" />
                <p>
                  Butuh pendampingan? Petugas helpdesk siap membantu, termasuk
                  untuk layanan prioritas.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section
          id="antrean"
          className={`${'tw-home-section py-26 max-[767px]:py-17'} ${'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'}`}
          aria-labelledby="queue-heading"
        >
          <Reveal>
            <div
              className={
                'tw-home-queueHeading [&_>_p]:text-[14px] [&_>_p]:leading-[1.8] [&_>_p]:text-(--home-muted) [&_>_p]:mt-4.25 text-center mb-10.5 max-[767px]:[&_>_p]:text-[13px] max-[767px]:[&_>_p]:mt-3.75 max-[767px]:text-left max-[767px]:mb-7'
              }
            >
              <h2 id="queue-heading">Ketahui antrean sebelum berangkat.</h2>
              <p>
                Gambaran pelayanan di gedung MPP untuk membantu merencanakan
                kunjungan Anda.
              </p>
            </div>
          </Reveal>
          <div
            className={
              'tw-home-queuePanel grid grid-cols-[1.8fr_1fr] border border-(--home-line) border-solid rounded-[20px] bg-(image:--home-card-gradient) shadow-[0_18px_42px_#28665d0b] overflow-hidden max-[767px]:grid-cols-[1fr]'
            }
          >
            <div
              className={
                'tw-home-queueOverview p-8.5 max-[767px]:p-[25px_22px]'
              }
            >
              <span
                className={'tw-home-snapshot text-[12px] text-(--home-muted)'}
              >
                Data demo · {scenario.updatedAt}
              </span>
              <div
                className={
                  'tw-home-metrics grid grid-cols-3 gap-4.5 mt-7.25 [&_strong]:block [&_strong]:text-[52px] [&_strong]:font-[450] [&_strong]:tracking-[-0.065em] [&_strong]:leading-[1.1] [&_strong]:tabular-nums [&_span]:block [&_span]:mt-2.5 [&_span]:text-[12px] [&_span]:text-(--home-muted) max-[767px]:gap-2.5 max-[767px]:[&_strong]:text-[42px] max-[767px]:[&_span]:text-[12px] max-[767px]:[&_span]:leading-[1.7]'
                }
              >
                {[
                  { value: scenario.totals.waiting, label: 'Sedang menunggu' },
                  { value: scenario.totals.serving, label: 'Sedang dilayani' },
                  {
                    value: scenario.totals.completed,
                    label: 'Selesai hari ini',
                  },
                ].map((stat) => (
                  <div key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
              <div
                className={
                  'tw-home-waitNote flex items-center gap-2.75 border-t border-t-(--home-line) mt-7.5 pt-5.25 text-[12px] leading-[1.7] text-(--home-muted) [&_svg]:w-4 [&_svg]:h-4 [&_strong]:text-(--home-ink) [&_strong]:font-[550]'
                }
              >
                <Clock3 aria-hidden="true" />
                <span>
                  Rata-rata waktu tunggu{' '}
                  <strong>{scenario.totals.averageWait} menit.</strong> Dapat
                  berubah sesuai kondisi layanan.
                </span>
              </div>
            </div>
            <div
              className={
                'tw-home-ticketPrompt p-8.75 bg-transparent flex flex-col items-start justify-center [&_>_svg]:text-(--home-accent) [&_>_svg]:mb-4 [&_>_svg]:w-6.25 [&_>_svg]:h-6.25 [&_h3]:text-[21px] [&_h3]:font-[550] [&_h3]:tracking-[-0.035em] [&_p]:text-[14px] [&_p]:leading-[1.8] [&_p]:text-(--home-muted) [&_p]:mt-2.5 [&_a]:mt-5.5 max-[767px]:p-[28px_24px]'
              }
            >
              <Ticket aria-hidden="true" />
              <h3>Sudah punya tiket?</h3>
              <p>Lihat posisi antrean dan loket tujuan Anda.</p>
              <p
                className={
                  'tw-home-ticketInstruction in-[.tw-home-ticketPrompt]:max-w-[30ch] in-[.tw-home-ticketPrompt]:mt-5 in-[.tw-home-ticketPrompt]:p-[14px_16px] in-[.tw-home-ticketPrompt]:border in-[.tw-home-ticketPrompt]:border-[#b9d5ce] in-[.tw-home-ticketPrompt]:border-solid in-[.tw-home-ticketPrompt]:rounded-[14px] in-[.tw-home-ticketPrompt]:bg-(image:--home-floating-gradient) in-[.tw-home-ticketPrompt]:text-(--home-accent-hover) in-[.tw-home-ticketPrompt]:font-[550] in-[.tw-home-ticketPrompt]:shadow-[inset_0_1px_0_var(--home-highlight)]'
                }
              >
                Buka tautan dari QR pada tiket Anda untuk memantau giliran di
                HP.
              </p>
            </div>
          </div>
        </section>
        <section
          className={'tw-home-agencySection py-20.5 max-[767px]:py-15'}
          aria-labelledby="agency-heading"
        >
          <div
            className={
              'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'
            }
          >
            <Reveal>
              <div
                className={
                  'tw-home-sectionIntro text-center mb-11 [&_>_p]:text-[14px] [&_>_p]:leading-[1.8] [&_>_p]:text-(--home-muted) [&_>_p]:mt-4.25 max-[767px]:text-left max-[767px]:mb-7 max-[767px]:[&_>_p]:text-[13px] max-[767px]:[&_>_p]:mt-3.75'
                }
              >
                <h2 id="agency-heading">Banyak keperluan. Satu tujuan.</h2>
                <p>Enam instansi terhubung dalam satu Mal Pelayanan Publik.</p>
              </div>
            </Reveal>
            <div
              className={
                'tw-home-agencyGrid grid grid-cols-3 gap-[12px_24px] max-[767px]:grid-cols-2 max-[767px]:gap-[6px_16px]'
              }
            >
              {agencies.map((agency) => (
                <Link
                  key={agency.id}
                  href={scenarioHref(
                    `/layanan?agency=${agency.id}`,
                    scenario.id,
                  )}
                  className={
                    'tw-home-agencyItem flex items-start gap-4.25 p-[28px_10px] border-0 border-b border-b-(--home-line) bg-transparent shadow-[none] [&:hover]:relative [&:hover]:z-1 [&:hover]:border-b-transparent [&:hover]:rounded-[20px] [&:hover]:bg-(image:--home-card-gradient) [&:hover]:[outline:1px_solid_#99beb5] [&:hover]:shadow-[inset_0_1px_0_var(--home-highlight),0_18px_38px_#28665d14] [&:hover]:transform-[translateY(-4px)] [&_>_svg]:mt-0.75 [&_>_svg]:text-(--home-muted) [&_h3]:text-[14px] [&_h3]:font-semibold [&_p]:text-(--home-muted) [&_p]:text-[12px] [&_p]:leading-[1.8] [&_p]:mt-2 [&_p]:max-w-[26ch] [&_p]:min-h-10.75 max-[767px]:flex-col max-[767px]:gap-3.5 max-[767px]:p-[25px_0] max-[767px]:[&_h3]:text-[13px] max-[767px]:[&_p]:text-[12px] max-[767px]:[&_p]:min-h-14.75'
                  }
                >
                  <Building2 aria-hidden="true" />
                  <span>
                    <h3>{agency.name}</h3>
                    <p>{agency.description}</p>
                    <span
                      className={
                        'tw-home-agencyCount flex items-center gap-3 text-[12px] mt-3.75 font-[550] [&_svg]:w-3.5 [&_svg]:h-3.5'
                      }
                    >
                      {agency.serviceCount} layanan{' '}
                      <ArrowUpRight aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section
          id="kunjungan"
          className={`${'tw-home-section py-26 max-[767px]:py-17'} ${'tw-home-container w-[min(1160px,calc(100%-96px))] mx-auto max-[767px]:w-[calc(100%-40px)]'} ${'tw-home-visitSection grid grid-cols-[1fr_1fr] items-center gap-25 [&_h2]:text-[clamp(30px,3.5vw,44px)] [&_>_div_>_p]:text-[13px] [&_>_div_>_p]:text-(--home-muted) [&_>_div_>_p]:leading-[1.9] [&_>_div_>_p]:mt-5.5 max-[1050px]:gap-12.5 max-[767px]:grid-cols-[1fr] max-[767px]:gap-8'}`}
          aria-labelledby="visit-heading"
        >
          <Reveal>
            <span
              className={
                'tw-home-eyebrow block text-(--home-accent) text-[12px] tracking-[0.14em] font-semibold mb-4.5 max-[767px]:text-[10px]'
              }
            >
              SAMPAI JUMPA DI MPP
            </span>
            <h2 id="visit-heading">
              Pelayanan yang dekat
              <br />
              dengan warga.
            </h2>
            <p>
              Gedung MPP Kabupaten Ponorogo, Lantai 1-2.
              <br />
              Senin-Kamis, pukul 08.00-15.30 WIB.
            </p>
            <div
              className={
                'tw-home-visitActions flex items-center flex-wrap gap-[10px_18px] mt-6.25'
              }
            >
              <Link
                href={scenarioHref('/lokasi-jam', scenario.id)}
                className={
                  'tw-home-primarySectionLink inline-flex items-center justify-center gap-3.25 min-h-12 p-[0_21px] rounded-[30px] bg-(image:--home-gradient) text-white text-[12px] font-semibold shadow-[0_12px_24px_#173e3517] [&:hover]:bg-(image:--home-gradient-hover) [&:hover]:transform-[translateY(-2px)] [&_svg]:w-4 [&_svg]:h-4'
                }
              >
                Lihat detail lokasi &amp; jam <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href={scenarioHref('/#panduan', scenario.id)}
                className={
                  'tw-home-supportingLink inline-flex items-center min-h-11 px-1 text-(--home-muted) text-[12px] font-[550] underline decoration-[#28665d59] underline-offset-[5px] [&:hover]:text-(--home-accent-hover) [&:hover]:decoration-[currentColor]'
                }
              >
                Ringkasan panduan
              </Link>
            </div>
          </Reveal>
          <div
            className={
              'tw-home-visitChecklist rounded-[20px] bg-(image:--home-card-gradient) border border-(--home-line) border-solid shadow-[0_16px_34px_#28665d0b] p-8.5 [&_h3]:text-[17px] [&_h3]:font-[550] [&_h3]:tracking-[-0.03em] [&_h3]:mb-5.75 [&_>_p]:flex [&_>_p]:items-center [&_>_p]:gap-3.25 [&_>_p]:text-[12px]! [&_>_p]:mt-4! [&_>_p_svg]:w-4.25 [&_>_p_svg]:h-4.25 [&_>_p_svg]:text-(--home-accent) [&_>_div]:flex [&_>_div]:gap-3.5 [&_>_div]:pt-6.5 [&_>_div]:mt-6.5 [&_>_div]:border-t [&_>_div]:border-t-(--home-line) [&_>_div]:text-[12px] [&_>_div]:text-(--home-muted) [&_a]:flex [&_a]:gap-2.5 [&_a]:items-center [&_a]:mt-2.25 [&_a]:min-h-7 [&_a]:text-[12px] [&_a]:text-(--home-ink) [&_a]:font-[550] [&_a_svg]:w-3.75 [&_a_svg]:h-3.75 max-[767px]:p-7'
            }
          >
            <h3>Sebelum berangkat</h3>
            {[
              'Periksa persyaratan layanan tujuan',
              'Siapkan dokumen asli dan salinan',
              'Cek kondisi antrean di beranda',
            ].map((item) => (
              <p key={item}>
                <Check aria-hidden="true" />
                {item}
              </p>
            ))}
            <div>
              <Ticket aria-hidden="true" />
              <span>
                Sudah di gedung MPP?
                <strong>Ambil nomor melalui kiosk di lobi utama.</strong>
              </span>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter scenario={scenario.id} label={scenario.label} />
    </div>
  );
}
