'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { RefreshCw } from 'lucide-react';

type Captcha = {
  captchaId: string;
  image: string;
  expiresAt?: string;
};

type Status = 'loading' | 'ready' | 'error';

export default function CaptchaField({
  disabled = false,
  onCaptchaIdChange,
  captchaInputProps,
}: {
  disabled?: boolean;
  onCaptchaIdChange?: (captchaId: string) => void;
  captchaInputProps?: ComponentProps<'input'>;
}) {
  const [captcha, setCaptcha] = useState<Captcha | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const captchaIdChangeRef = useRef(onCaptchaIdChange);

  useEffect(() => {
    captchaIdChangeRef.current = onCaptchaIdChange;
  }, [onCaptchaIdChange]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      captchaIdChangeRef.current?.('');

      try {
        const response = await fetch('/api/captcha', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);

        if (!response.ok || !body?.image) {
          throw new Error(body?.message ?? 'Captcha tidak tersedia.');
        }
        if (cancelled) return;

        setCaptcha({
          captchaId: body.captchaId,
          image: body.image,
          expiresAt: body.expiresAt,
        });
        setErrorMessage('');
        setStatus('ready');
        captchaIdChangeRef.current?.(body.captchaId);
      } catch (error) {
        if (cancelled) return;

        setCaptcha(null);
        setErrorMessage(
          error instanceof Error ? error.message : 'Gagal memuat captcha.',
        );
        setStatus('error');
        captchaIdChangeRef.current?.('');
      }
    }

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [refreshKey]);

  function handleRefresh() {
    setStatus('loading');
    setErrorMessage('');
    setRefreshKey((key) => key + 1);
  }

  return (
    <div className="grid gap-2 text-[12px] font-semibold text-(--home-ink)">
      <span>Kode captcha</span>
      <div className="flex items-center gap-2">
        <div className="grid min-h-12 flex-1 place-items-center overflow-hidden rounded-xl border border-(--home-line) bg-white">
          {status === 'loading' && (
            <span className="text-[12px] font-normal text-(--home-muted)">
              Memuat captcha...
            </span>
          )}
          {status === 'ready' &&
            captcha && (
              <img
                src={captcha.image}
                alt="Gambar kode captcha"
                className="h-12 w-full object-contain"
              />
            )}
          {status === 'error' && (
            <span className="px-3 text-center text-[12px] font-normal text-(--home-muted)">
              {errorMessage}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={disabled || status === 'loading'}
          aria-label="Muat ulang captcha"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-(--home-line) bg-white text-(--home-muted) outline-none transition hover:text-(--home-accent) focus-visible:border-[#82afa5] focus-visible:ring-3 focus-visible:ring-(--home-accent)/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw aria-hidden="true" />
        </button>
      </div>
      <input
        type="text"
        autoComplete="off"
        inputMode="text"
        maxLength={8}
        spellCheck={false}
        disabled={disabled}
        placeholder="Masukkan kode captcha"
        className="min-h-12 w-full rounded-xl border border-(--home-line) bg-white px-4 text-[13px] font-normal text-(--home-ink) outline-none transition placeholder:text-(--home-muted) focus:border-[#82afa5] focus:ring-3 focus:ring-(--home-accent)/20 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-300 aria-invalid:focus:border-red-400 aria-invalid:focus:ring-red-200/60"
        {...captchaInputProps}
      />
    </div>
  );
}
