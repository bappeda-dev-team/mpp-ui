import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Landmark, MapPin, Search } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan | MPP Kabupaten Ponorogo',
  description:
    'Halaman yang Anda tuju tidak tersedia di Portal MPP Kabupaten Ponorogo.',
};

export default function NotFound() {
  return (
    <div
      className={
        'tw-missing-page [--ink:#242721] [--muted:#65685f] [--line:#dfe2d8] [--paper:#fcfcfa] [--sage:#e9ece4] [--accent:#a54d28] min-h-dvh overflow-hidden flex flex-col bg-(--paper) text-(--ink) [&_a]:[-webkit-tap-highlight-color:transparent] [&_a:focus-visible]:[outline:3px_solid_var(--accent)] [&_a:focus-visible]:outline-offset-4'
      }
    >
      <header
        className={
          'tw-missing-header w-[min(1240px,calc(100%-96px))] h-27 m-[0_auto] flex justify-between items-center border-b border-b-(--line) max-[800px]:w-[min(100%-40px,620px)] max-[800px]:h-20.5'
        }
      >
        <Link
          href="/"
          className={
            'tw-missing-brand flex items-center gap-3 text-inherit no-underline [&_strong]:block [&_strong]:text-[13px] [&_strong]:font-bold [&_strong]:tracking-[-0.025em] [&_small]:block [&_small]:mt-0.5 [&_small]:text-muted [&_small]:text-[12px] max-[440px]:[&_strong]:text-[12px] max-[440px]:[&_small]:text-[11px]'
          }
          aria-label="Kembali ke Beranda MPP Ponorogo"
        >
          <span
            className={
              'tw-missing-brandMark w-10.5 h-10.5 grid place-items-center rounded-[50%] bg-(--ink) text-white [&_svg]:w-5.25 [&_svg]:h-5.25 [&_svg]:stroke-[1.7]'
            }
          >
            <Landmark aria-hidden="true" />
          </span>
          <span>
            <strong>MPP Kabupaten Ponorogo</strong>
            <small>Portal pelayanan warga</small>
          </span>
        </Link>
        <Link
          href="/layanan"
          className={
            'tw-missing-headerLink inline-flex items-center justify-center gap-2.5 rounded-[999px] text-[13px] font-[650] no-underline [transition:transform_180ms_ease,background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease] p-[11px_14px] text-[#50534c] [&:hover]:bg-(--sage) [&:hover]:text-(--ink) [&_svg]:w-4.25 [&_svg]:h-4.25 [&_svg]:stroke-[1.8] max-[800px]:p-2.5 max-[800px]:[font-size:0] max-[800px]:[&_svg]:w-4.75 max-[800px]:[&_svg]:h-4.75'
          }
        >
          <Search aria-hidden="true" />
          Cari layanan
        </Link>
      </header>

      <main
        id="main-content"
        className={
          'tw-missing-main w-[min(1160px,calc(100%-96px))] flex-1 m-[0_auto] grid grid-cols-[minmax(0,0.88fr)_minmax(410px,0.92fr)] items-center gap-[clamp(40px,7vw,120px)] p-[60px_0_72px] max-[800px]:w-[min(100%-40px,620px)] max-[800px]:grid-cols-[1fr] max-[800px]:gap-4.5 max-[800px]:p-[62px_0_42px]'
        }
      >
        <section
          className={
            'tw-missing-copy relative z-1 max-w-132.5 [&_h1]:max-w-127.5 [&_h1]:m-[12px_0_0] [&_h1]:text-[clamp(48px,5vw,72px)] [&_h1]:leading-[1.02] [&_h1]:tracking-[-0.072em] [&_h1]:font-semibold [&_h1]:text-balance max-[800px]:max-w-130 max-[800px]:[&_h1]:text-[clamp(44px,12vw,62px)] max-[440px]:[&_h1]:tracking-[-0.065em]'
          }
          aria-labelledby="not-found-title"
        >
          <span
            className={
              'tw-missing-code block text-accent text-[13px] font-[750] tracking-[0.16em]'
            }
          >
            404
          </span>
          <p
            className={
              'tw-missing-kicker m-[17px_0_0] text-[11px] font-[750] tracking-[0.16em] text-muted'
            }
          >
            HALAMAN TIDAK DITEMUKAN
          </p>
          <h1 id="not-found-title">Tujuan Anda belum ada di peta.</h1>
          <p
            className={
              'tw-missing-description max-w-110 m-[24px_0_0] text-muted text-[15px] leading-[1.8] max-[440px]:text-[14px]'
            }
          >
            Tautannya mungkin sudah berubah, atau alamat yang dimasukkan belum
            tepat. Mari mulai lagi dari halaman yang tersedia.
          </p>
          <div
            className={
              'tw-missing-actions flex flex-wrap gap-2.5 mt-7.75 max-[440px]:grid max-[440px]:grid-cols-[1fr]'
            }
          >
            <Link
              href="/"
              className={
                'tw-missing-primaryAction inline-flex items-center justify-center gap-2.5 rounded-[999px] text-[13px] font-[650] no-underline [transition:transform_180ms_ease,background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease] min-h-12.25 p-[0_19px_0_22px] bg-(--ink) text-white [&_svg]:w-4.5 [&_svg]:h-4.5 [&_svg]:stroke-[1.8] [&:hover]:bg-[#42463d] [&:hover]:transform-[translateY(-2px)] active:transform-[translateY(1px)] max-[440px]:w-full'
              }
            >
              Kembali ke beranda <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="/layanan"
              className={
                'tw-missing-secondaryAction inline-flex items-center justify-center gap-2.5 rounded-[999px] text-[13px] font-[650] no-underline [transition:transform_180ms_ease,background-color_180ms_ease,color_180ms_ease,border-color_180ms_ease] min-h-12.25 p-[0_22px] border border-[#cfd3c9] border-solid text-(--ink) [&:hover]:border-(--ink) [&:hover]:bg-(--sage) [&:hover]:transform-[translateY(-2px)] active:transform-[translateY(1px)] max-[440px]:w-full'
              }
            >
              Lihat semua layanan
            </Link>
          </div>
          <p
            className={
              'tw-missing-helpNote flex items-start gap-2.25 max-w-102.5 m-[31px_0_0] text-[#73766e] text-[12px] leading-[1.6] [&_svg]:w-4 [&_svg]:h-4 [&_svg]:mt-px [&_svg]:text-accent [&_svg]:flex-none [&_svg]:stroke-[1.8]'
            }
          >
            <MapPin aria-hidden="true" />
            Butuh bantuan langsung? Kunjungi helpdesk di Lantai 1 gedung MPP.
          </p>
        </section>

        <div
          className={
            'tw-missing-visual relative min-h-125 grid place-items-center isolate max-[800px]:min-h-auto max-[800px]:-order-1'
          }
          aria-hidden="true"
        >
          <div
            className={
              'tw-missing-ringOne absolute z-0 border border-[#dfe3d9] border-solid rounded-[50%] w-[min(34vw,470px)] aspect-[1] max-[800px]:w-[min(72vw,390px)]'
            }
          />
          <div
            className={
              'tw-missing-ringTwo absolute z-0 border border-[#dfe3d9] rounded-[50%] w-[min(42vw,610px)] aspect-[1] border-dashed opacity-[0.72] animate-[orbit_50s_linear_infinite] max-[800px]:w-[min(88vw,465px)] motion-reduce:animate-none'
            }
          />
          <Image
            src="/images/not-found-wayfinding.png"
            alt=""
            width={1024}
            height={1280}
            priority
            className={
              'tw-missing-illustration relative z-1 w-[min(100%,510px)] h-auto filter-[drop-shadow(0_24px_36px_rgb(36_39_33/0.1))] animate-[settle_850ms_cubic-bezier(0.16,1,0.3,1)_both] max-[800px]:w-[min(100%,365px)] motion-reduce:animate-none'
            }
          />
        </div>
      </main>

      <footer
        className={
          'tw-missing-footer w-[min(1240px,calc(100%-96px))] min-h-18.5 m-[0_auto] flex items-center justify-between gap-5 border-t border-t-(--line) text-[#74776f] text-[11px] [&_span:first-child]:text-[#42453e] [&_span:first-child]:font-[650] max-[800px]:w-[min(100%-40px,620px)] max-[800px]:min-h-19.5 max-[800px]:text-[10px] max-[440px]:items-start max-[440px]:flex-col max-[440px]:justify-center max-[440px]:gap-1.25'
        }
      >
        <span>MPP Kabupaten Ponorogo</span>
        <span>Informasi pelayanan yang lebih mudah dijangkau.</span>
      </footer>
    </div>
  );
}
