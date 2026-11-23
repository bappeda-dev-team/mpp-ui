'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, getSession } from 'next-auth/react';
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import CaptchaField from './captcha-field';
import { roleDestination, safeCallbackUrl } from '@/lib/auth-redirect';

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: field(formData, 'email'),
        password: field(formData, 'password'),
        captchaId: field(formData, 'captchaId'),
        captchaAnswer: field(formData, 'captcha'),
      });

      if (!result?.ok) {
        setError('Email, kata sandi, atau kode captcha salah.');
        setCaptchaKey((key) => key + 1);
        setSubmitting(false);
        return;
      }

      const session = await getSession();
      const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl'));
      const destination =
        callbackUrl ?? roleDestination(session?.user?.role);

      router.replace(destination);
      router.refresh();
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.');
      setCaptchaKey((key) => key + 1);
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" className="tw-info-main">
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

          <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-[12px] font-semibold text-(--home-ink)">
              Email
              <input
                type="text"
                name="email"
                autoComplete="email"
                placeholder="nama@contoh.go.id"
                required
                disabled={submitting}
                className="min-h-12 w-full rounded-xl border border-(--home-line) bg-white px-4 text-[13px] font-normal text-(--home-ink) outline-none transition placeholder:text-(--home-muted) focus:border-[#82afa5] focus:ring-3 focus:ring-(--home-accent)/20 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>
            <label className="grid gap-2 text-[12px] font-semibold text-(--home-ink)">
              Kata sandi
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  required
                  disabled={submitting}
                  className="min-h-12 w-full rounded-xl border border-(--home-line) bg-white px-4 pr-12 text-[13px] font-normal text-(--home-ink) outline-none transition placeholder:text-(--home-muted) focus:border-[#82afa5] focus:ring-3 focus:ring-(--home-accent)/20 disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  disabled={submitting}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-(--home-muted) outline-none transition hover:text-(--home-accent) focus-visible:text-(--home-accent) disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </label>
            <CaptchaField key={captchaKey} disabled={submitting} />
            {error !== '' && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] font-normal text-red-700"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-12 items-center justify-center gap-3 rounded-[30px] bg-(image:--home-gradient) px-5 text-[12px] font-semibold text-white shadow-[0_12px_24px_#173e3517] transition hover:-translate-y-0.5 hover:bg-(image:--home-gradient-hover) active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
              <ArrowRight aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
