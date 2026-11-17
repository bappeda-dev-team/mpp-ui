import type { Metadata } from 'next';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { HomeHeader, PublicFooter } from '@/components/home-experience';
import { getScenarioData } from '@/lib/mpp-data';

export const metadata: Metadata = { title: 'Masuk | MPP Kabupaten Ponorogo' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const query = await searchParams;
  const scenario = getScenarioData(query.scenario);

  return (
    <div
    >
      <HomeHeader scenario={scenario.id} />
      <main
        id="main-content"
        className="tw-info-main pt-31.5 max-[767px]:pt-24"
      >
        <section className="tw-info-container mx-auto w-[min(1080px,calc(100%-64px))] py-[82px_96px] max-[767px]:w-[min(100%-36px,1080px)] max-[767px]:py-[54px_72px]">
          <div className="mx-auto w-full max-w-md rounded-[28px] border border-(--home-line) bg-(image:--home-floating-gradient) p-8 shadow-[inset_0_1px_0_var(--home-highlight),0_24px_50px_#28665d14] sm:p-10">
            <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(145deg,#ffffff,#dcedea)] text-(--home-accent)">
              <LockKeyhole aria-hidden="true" />
            </span>
            <span className="mt-6 block text-[11px] font-[650] tracking-[0.16em] text-(--home-accent)">
              AKSES PETUGAS
            </span>
            <h1 className="mt-4 text-[clamp(32px,4vw,42px)] font-[520] leading-[1.1] tracking-[-0.05em] text-balance">
              Masuk ke akun
            </h1>
            <p className="mt-4 text-[13px] leading-[1.85] text-(--home-muted)">
              Gunakan akun petugas untuk mengakses panel operasional MPP.
            </p>

            <form className="mt-8 grid gap-5">
              <label className="grid gap-2 text-[12px] font-semibold text-(--home-ink)">
                Email atau nama pengguna
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  placeholder="nama@contoh.go.id"
                  className="min-h-12 w-full rounded-xl border border-(--home-line) bg-white px-4 text-[13px] font-normal text-(--home-ink) outline-none transition placeholder:text-(--home-muted) focus:border-[#82afa5] focus:ring-3 focus:ring-(--home-accent)/20"
                />
              </label>
              <label className="grid gap-2 text-[12px] font-semibold text-(--home-ink)">
                Kata sandi
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  className="min-h-12 w-full rounded-xl border border-(--home-line) bg-white px-4 text-[13px] font-normal text-(--home-ink) outline-none transition placeholder:text-(--home-muted) focus:border-[#82afa5] focus:ring-3 focus:ring-(--home-accent)/20"
                />
              </label>
              <button
                type="submit"
                className="mt-2 inline-flex min-h-12 items-center justify-center gap-3 rounded-[30px] bg-(image:--home-gradient) px-5 text-[12px] font-semibold text-white shadow-[0_12px_24px_#173e3517] transition hover:-translate-y-0.5 hover:bg-(image:--home-gradient-hover) active:translate-y-px"
              >
                Masuk <ArrowRight aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      </main>
      <PublicFooter scenario={scenario.id} label={scenario.label} />
    </div>
  );
}
