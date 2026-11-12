import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  BadgeHelp,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  MapPin,
  ScanLine,
  Smartphone,
} from 'lucide-react';
import { HomeHeader, PublicFooter } from '@/components/home-experience';
import { getScenarioData, scenarioHref } from '@/lib/mpp-data';

export const metadata: Metadata = {
  title: 'Panduan Kunjungan | MPP Kabupaten Ponorogo',
  description:
    'Panduan menyiapkan dokumen, mengambil antrean, dan mendapatkan bantuan saat berkunjung ke MPP Kabupaten Ponorogo.',
};

const steps = [
  {
    icon: ClipboardCheck,
    title: 'Sebelum berangkat',
    items: [
      'Pilih layanan dan baca seluruh persyaratannya.',
      'Siapkan dokumen asli serta salinan yang diminta.',
      'Periksa kondisi antrean dan jam pelayanan hari itu.',
    ],
  },
  {
    icon: ScanLine,
    title: 'Saat tiba di MPP',
    items: [
      'Datang ke lobi utama dan ikuti penunjuk zona layanan.',
      'Ambil nomor antrean melalui kiosk yang tersedia.',
      'Simpan tiket karena nomor dan QR dipakai selama kunjungan.',
    ],
  },
  {
    icon: Smartphone,
    title: 'Saat menunggu',
    items: [
      'Pindai QR pada tiket untuk memantau antrean dari HP.',
      'Perhatikan display dan suara panggilan di ruang tunggu.',
      'Saat dipanggil, menuju loket yang tertulis pada tiket.',
    ],
  },
];

export default async function VisitGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const query = await searchParams;
  const scenario = getScenarioData(query.scenario);

  return (
    <div
      className={`${'tw-home-home scheme-light bg-(--home-bg) text-(--home-ink) overflow-clip [&_svg]:w-5 [&_svg]:h-5 [&_svg]:stroke-[1.7] [&_svg]:shrink-0 [&_a]:[-webkit-tap-highlight-color:transparent] [&_button]:[-webkit-tap-highlight-color:transparent] [&_summary]:[-webkit-tap-highlight-color:transparent] [&_a]:[transition:background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease,transform_220ms_ease] [&_button]:[transition:background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease,transform_220ms_ease] **:focus-visible:[outline:3px_solid_var(--home-accent)] **:focus-visible:outline-offset-4 [&_section[id]]:scroll-mt-28.5 [&_h2]:text-[clamp(30px,3.5vw,46px)] [&_h2]:leading-[1.16] [&_h2]:tracking-[-0.055em] [&_h2]:font-[550] [&_h2]:text-balance max-[767px]:[&_h2]:text-[33px] motion-reduce:**:animate-none! motion-reduce:**:transition-none! motion-reduce:[&_*::before]:animate-none! motion-reduce:[&_*::before]:transition-none! motion-reduce:[&_*::after]:animate-none! motion-reduce:[&_*::after]:transition-none!'} ${'tw-info-page min-h-dvh bg-[radial-gradient(circle_at_92%_8%,#d7ebe5_0,transparent_28rem),radial-gradient(circle_at_5%_52%,#e9f2ef_0,transparent_24rem)] bg-(--home-bg)'}`}
    >
      <HomeHeader scenario={scenario.id} />
      <main
        id="main-content"
        className={'tw-info-main pt-31.5 max-[767px]:pt-24'}
      >
        <section
          className={`${'tw-info-container w-[min(1080px,calc(100%-64px))] mx-auto max-[767px]:w-[min(100%-36px,1080px)]'} ${'tw-info-hero grid grid-cols-[minmax(0,1.45fr)_minmax(290px,0.72fr)] items-stretch gap-13.5 py-[82px_96px] [&_h1]:max-w-[12ch] [&_h1]:mt-6 [&_h1]:text-[clamp(46px,6vw,72px)] [&_h1]:font-[520] [&_h1]:tracking-[-0.065em] [&_h1]:leading-[1.02] [&_h1]:text-balance max-[900px]:grid-cols-[1fr] max-[900px]:gap-9 max-[900px]:[&_h1]:max-w-[15ch] max-[767px]:py-[54px_72px] max-[767px]:[&_h1]:text-[45px]'}`}
        >
          <div className={'tw-info-heroCopy flex flex-col justify-center'}>
            <span
              className={
                'tw-info-eyebrow text-(--home-accent) text-[11px] font-[650] tracking-[0.16em]'
              }
            >
              PANDUAN KUNJUNGAN
            </span>
            <h1>Datang dengan persiapan yang tepat.</h1>
            <p
              className={
                'tw-info-lead max-w-[58ch] mt-6.25 text-(--home-muted) text-[15px] leading-[1.9] max-[767px]:text-[13px]'
              }
            >
              Ikuti alur sederhana dari rumah sampai loket agar dokumen siap,
              antrean mudah dipantau, dan kunjungan terasa lebih tenang.
            </p>
            <Link
              href={scenarioHref('/#panduan', scenario.id)}
              className={
                'tw-info-backLink inline-flex items-center gap-2.5 w-fit min-h-10.5 mt-7.5 text-(--home-accent-hover) text-[12px] font-semibold [&_svg]:w-3.75 [&_svg]:h-3.75'
              }
            >
              <ArrowLeft aria-hidden="true" /> Kembali ke ringkasan beranda
            </Link>
          </div>
          <aside
            className={
              "tw-info-heroCard relative overflow-hidden flex flex-col justify-between min-h-102.5 p-8.5 border border-[#2f7061] border-solid rounded-[28px] bg-[radial-gradient(circle_at_100%_0%,#4d927d_0,transparent_55%),linear-gradient(145deg,#153e35,#235f50)] text-white shadow-[0_28px_60px_#173e3526,inset_0_1px_0_#ffffff24] [&::after]:content-[''] [&::after]:absolute [&::after]:-right-17 [&::after]:-bottom-18 [&::after]:w-55 [&::after]:aspect-[1] [&::after]:border [&::after]:border-[#ffffff2b] [&::after]:border-solid [&::after]:rounded-[50%] [&::after]:shadow-[0_0_0_32px_#ffffff0b,0_0_0_64px_#ffffff0a] [&_strong]:block [&_strong]:max-w-[13ch] [&_strong]:mt-3 [&_strong]:text-[28px] [&_strong]:font-[520] [&_strong]:leading-tight [&_strong]:tracking-[-0.045em] [&_p]:mt-3.5 [&_p]:text-[#cfe2dd] [&_p]:text-[12px] [&_p]:leading-[1.75] max-[900px]:min-h-85 max-[767px]:p-6.5 max-[767px]:min-h-80"
            }
            aria-label="Ringkasan kunjungan"
          >
            <span
              className={
                'tw-info-heroIcon relative z-1 grid place-items-center w-13.5 h-13.5 border border-[#ffffff30] border-solid rounded-[18px] bg-[linear-gradient(145deg,#ffffff24,#ffffff0d)] [&_svg]:w-6.25 [&_svg]:h-6.25'
              }
            >
              <FileCheck2 aria-hidden="true" />
            </span>
            <div className={'tw-info-heroCardContent relative z-1'}>
              <span
                className={
                  'tw-info-heroCardLabel block text-[#c5ded7] text-[11px] tracking-[0.12em] uppercase'
                }
              >
                Alur utama
              </span>
              <strong>Tiga tahap, dari dokumen sampai loket.</strong>
              <p>Gunakan halaman ini sebagai checklist sebelum berangkat.</p>
              <div
                className={
                  'tw-info-status flex items-start gap-3.25 mt-5 pt-5 border-t border-t-[#ffffff29] [&_svg]:w-4.25 [&_svg]:h-4.25 [&_svg]:mt-px [&_span]:block [&_span]:text-[#cfe2dd] [&_span]:text-[11px] [&_span]:leading-[1.65] [&_b]:block [&_b]:mb-0.5 [&_b]:text-white [&_b]:text-[12px] [&_b]:font-semibold'
                }
              >
                <Clock3 aria-hidden="true" />
                <span>
                  <b>{scenario.system.label}</b>
                  {scenario.system.detail} · diperbarui {scenario.updatedAt}
                </span>
              </div>
            </div>
          </aside>
        </section>

        <section
          className={
            'tw-info-section py-22 border-t border-t-(--home-line) max-[767px]:py-17'
          }
          aria-labelledby="guide-flow-heading"
        >
          <div
            className={
              'tw-info-container w-[min(1080px,calc(100%-64px))] mx-auto max-[767px]:w-[min(100%-36px,1080px)]'
            }
          >
            <div
              className={
                'tw-info-sectionHeading grid grid-cols-[0.8fr_1.2fr] gap-12.5 [align-items:end] mb-12 [&_h2]:max-w-[13ch] [&_h2]:text-[clamp(34px,4vw,48px)] [&_h2]:font-[520] [&_h2]:tracking-[-0.055em] [&_h2]:leading-[1.1] [&_p]:max-w-[58ch] [&_p]:justify-self-end [&_p]:text-(--home-muted) [&_p]:text-[13px] [&_p]:leading-[1.85] max-[767px]:grid-cols-[1fr] max-[767px]:gap-4.5 max-[767px]:mb-8 max-[767px]:[&_p]:justify-self-start'
              }
            >
              <h2 id="guide-flow-heading">
                Alur kunjungan, langkah demi langkah.
              </h2>
              <p>
                Persiapan yang baik mengurangi risiko harus kembali karena
                dokumen kurang dan membantu petugas melayani lebih cepat.
              </p>
            </div>
            <div
              className={
                'tw-info-stepGrid grid grid-cols-3 gap-4 max-[900px]:grid-cols-[1fr]'
              }
            >
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article
                    className={
                      "tw-info-stepCard flex flex-col min-h-82.5 p-7 border border-(--home-line) border-solid rounded-[22px] bg-(image:--home-card-gradient) shadow-[inset_0_1px_0_var(--home-highlight)] first:border-[#74a89c] first:bg-[radial-gradient(circle_at_100%_100%,#4b8f7b_0,transparent_64%),linear-gradient(145deg,#173e35,#245f50)] first:text-white first:shadow-[0_18px_38px_#173e351a,inset_0_1px_0_#ffffff22] [&_h3]:mt-10.5 [&_h3]:text-[21px] [&_h3]:font-[560] [&_h3]:tracking-[-0.035em] [&_h3]:leading-[1.3] [&_ul]:grid [&_ul]:gap-3 [&_ul]:mt-4.5 [&_ul]:p-0 [&_ul]:list-none [&_li]:relative [&_li]:pl-4.25 [&_li]:text-(--home-muted) [&_li]:text-[12px] [&_li]:leading-[1.75] [&_li::before]:content-[''] [&_li::before]:absolute [&_li::before]:top-[0.7em] [&_li::before]:left-0 [&_li::before]:w-1.25 [&_li::before]:h-1.25 [&_li::before]:rounded-[50%] [&_li::before]:bg-(--home-accent) [&:first-child_li]:text-[#d2e4df] [&:first-child_li::before]:bg-[#8bc5b5] max-[900px]:min-h-0 max-[767px]:p-6 max-[767px]:[&_h3]:mt-7.5"
                    }
                    key={step.title}
                  >
                    <div
                      className={
                        'tw-info-cardTop flex items-center justify-between text-(--home-accent) [.tw-info-stepCard:first-child_&]:text-[#d8ebe5] [&_>_svg]:w-5.75 [&_>_svg]:h-5.75'
                      }
                    >
                      <span
                        className={
                          'tw-info-number text-[11px] font-[650] tracking-[0.12em]'
                        }
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <Icon aria-hidden="true" />
                    </div>
                    <h3>{step.title}</h3>
                    <ul>
                      {step.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          className={`${'tw-info-section py-22 border-t border-t-(--home-line) max-[767px]:py-17'} ${'tw-info-container w-[min(1080px,calc(100%-64px))] mx-auto max-[767px]:w-[min(100%-36px,1080px)]'}`}
          aria-label="Bantuan kunjungan"
        >
          <div
            className={
              'tw-info-split grid grid-cols-[1.15fr_0.85fr] gap-4.5 max-[900px]:grid-cols-[1fr]'
            }
          >
            <div
              className={
                'tw-info-panel p-9.5 border border-(--home-line) border-solid rounded-3xl bg-(image:--home-floating-gradient) shadow-[inset_0_1px_0_var(--home-highlight)] [&_h2]:text-[clamp(27px,3vw,38px)] [&_h2]:font-[530] [&_h2]:tracking-[-0.05em] [&_h2]:leading-[1.18] [&_>_p]:mt-4 [&_>_p]:text-(--home-muted) [&_>_p]:text-[13px] [&_>_p]:leading-[1.85] max-[767px]:p-6.5'
              }
            >
              <h2>Saat nomor Anda dipanggil.</h2>
              <p>
                Cocokkan nomor pada tiket dengan display, lalu menuju loket dan
                siapkan dokumen agar mudah diserahkan kepada petugas.
              </p>
              <div className={'tw-info-infoRows grid gap-0 mt-6.75'}>
                <div
                  className={
                    'tw-info-infoRow grid grid-cols-[42px_1fr] gap-3.75 py-4.75 border-t border-t-(--home-line) [&_strong]:block [&_strong]:text-[13px] [&_strong]:font-semibold [&_span]:block [&_span]:mt-1.5 [&_span]:text-(--home-muted) [&_span]:text-[12px] [&_span]:leading-[1.7]'
                  }
                >
                  <span
                    className={
                      'tw-info-infoRowIcon grid place-items-center w-10.5 h-10.5 border border-[#bfd5d0] border-solid rounded-[14px] text-(--home-accent) bg-white [&_svg]:w-4.75 [&_svg]:h-4.75'
                    }
                  >
                    <Smartphone aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Pantau dari HP</strong>
                    <span>
                      QR pada tiket membuka status antrean tanpa perlu tetap
                      berdiri di depan display.
                    </span>
                  </span>
                </div>
                <div
                  className={
                    'tw-info-infoRow grid grid-cols-[42px_1fr] gap-3.75 py-4.75 border-t border-t-(--home-line) [&_strong]:block [&_strong]:text-[13px] [&_strong]:font-semibold [&_span]:block [&_span]:mt-1.5 [&_span]:text-(--home-muted) [&_span]:text-[12px] [&_span]:leading-[1.7]'
                  }
                >
                  <span
                    className={
                      'tw-info-infoRowIcon grid place-items-center w-10.5 h-10.5 border border-[#bfd5d0] border-solid rounded-[14px] text-(--home-accent) bg-white [&_svg]:w-4.75 [&_svg]:h-4.75'
                    }
                  >
                    <MapPin aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Ikuti zona layanan</strong>
                    <span>
                      Nama loket, lantai, dan zona tujuan tercantum pada tiket
                      antrean.
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <aside
              className={
                'tw-info-supportPanel p-9.5 border border-(--home-line) border-solid rounded-3xl bg-[radial-gradient(circle_at_100%_0%,#d8ebe5,transparent_62%),linear-gradient(150deg,#f9fbfa,#eef4f2)] shadow-[inset_0_1px_0_var(--home-highlight)] [&_h2]:text-[clamp(27px,3vw,38px)] [&_h2]:font-[530] [&_h2]:tracking-[-0.05em] [&_h2]:leading-[1.18] [&_>_p]:mt-4 [&_>_p]:text-(--home-muted) [&_>_p]:text-[13px] [&_>_p]:leading-[1.85] max-[767px]:p-6.5'
              }
            >
              <span
                className={
                  'tw-info-supportIcon grid place-items-center w-12.5 h-12.5 mb-15 rounded-[17px] bg-(image:--home-gradient) text-white [&_svg]:w-5.75 [&_svg]:h-5.75 max-[767px]:mb-10.5'
                }
              >
                <Accessibility aria-hidden="true" />
              </span>
              <h2>Butuh pendampingan?</h2>
              <p>
                Sampaikan kebutuhan kepada petugas helpdesk di lobi.
                Pendampingan tersedia untuk warga prioritas dan pengguna yang
                memerlukan bantuan akses.
              </p>
              <div className={'tw-info-infoRows grid gap-0 mt-6.75'}>
                <div
                  className={
                    'tw-info-infoRow grid grid-cols-[42px_1fr] gap-3.75 py-4.75 border-t border-t-(--home-line) [&_strong]:block [&_strong]:text-[13px] [&_strong]:font-semibold [&_span]:block [&_span]:mt-1.5 [&_span]:text-(--home-muted) [&_span]:text-[12px] [&_span]:leading-[1.7]'
                  }
                >
                  <span
                    className={
                      'tw-info-infoRowIcon grid place-items-center w-10.5 h-10.5 border border-[#bfd5d0] border-solid rounded-[14px] text-(--home-accent) bg-white [&_svg]:w-4.75 [&_svg]:h-4.75'
                    }
                  >
                    <BadgeHelp aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Mulai dari helpdesk</strong>
                    <span>
                      Petugas membantu menentukan layanan, zona, dan alur
                      antrean yang tepat.
                    </span>
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section
          className={`${'tw-info-container w-[min(1080px,calc(100%-64px))] mx-auto max-[767px]:w-[min(100%-36px,1080px)]'} ${'tw-info-closing grid grid-cols-[1fr_auto] items-center gap-10 my-[84px_104px] p-[42px_46px] border border-[#2c6a5b] border-solid rounded-[26px] bg-[radial-gradient(circle_at_85%_20%,#4b8f7c_0,transparent_52%),linear-gradient(140deg,#153e35,#235f50)] text-white shadow-[0_26px_54px_#173e3520] [&_h2]:text-[clamp(28px,3.5vw,42px)] [&_h2]:font-[520] [&_h2]:tracking-[-0.05em] [&_p]:mt-2.75 [&_p]:text-[#cee2dc] [&_p]:text-[12px] [&_p]:leading-[1.75] max-[900px]:grid-cols-[1fr] max-[767px]:my-[64px_80px] max-[767px]:p-[30px_25px]'}`}
          aria-labelledby="guide-next-heading"
        >
          <div>
            <h2 id="guide-next-heading">Siapkan layanan sebelum berangkat.</h2>
            <p>Periksa persyaratan atau lihat lokasi dan jam pelayanan MPP.</p>
          </div>
          <div
            className={
              'tw-info-actions flex flex-wrap justify-end gap-2.5 max-[900px]:justify-start max-[767px]:flex-col max-[767px]:items-stretch'
            }
          >
            <Link
              href={scenarioHref('/layanan', scenario.id)}
              className={
                'tw-info-primaryLink inline-flex items-center justify-center gap-3 min-h-12 p-[0_20px] rounded-[30px] text-[12px] font-semibold whitespace-nowrap bg-white text-[#153e35] [&:hover]:transform-[translateY(-2px)] [&_svg]:w-4 [&_svg]:h-4 motion-reduce:[&:hover]:transform-none'
              }
            >
              Pilih layanan <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href={scenarioHref('/lokasi-jam', scenario.id)}
              className={
                'tw-info-secondaryLink inline-flex items-center justify-center gap-3 min-h-12 p-[0_20px] rounded-[30px] text-[12px] font-semibold whitespace-nowrap border border-[#ffffff5c] border-solid text-white [&:hover]:transform-[translateY(-2px)] [&:hover]:bg-[#ffffff12] [&_svg]:w-4 [&_svg]:h-4 motion-reduce:[&:hover]:transform-none'
              }
            >
              Lokasi &amp; jam
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter scenario={scenario.id} label={scenario.label} />
    </div>
  );
}
