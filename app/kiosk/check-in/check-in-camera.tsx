'use client';

import { useEffect, useRef, useState } from 'react';
import type { IScannerControls } from '@zxing/browser';

export default function CheckInCamera({
  onCode,
}: {
  onCode: (code: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'starting' | 'scanning' | 'error'>(
    'starting',
  );
  const [error, setError] = useState('');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let controls: IScannerControls | undefined;
    let stream: MediaStream | undefined;

    async function startCamera(preview: HTMLVideoElement) {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          'Kamera memerlukan HTTPS atau localhost. Gunakan kode manual.',
        );
        setStatus('error');
        return;
      }

      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        if (cancelled) return;
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        const reader = new BrowserMultiFormatReader();
        controls = await reader.decodeFromStream(
          stream,
          preview,
          (result, _error, scanner) => {
            const code = result?.getText().trim();
            if (!code || cancelled) return;

            cancelled = true;
            scanner.stop();
            onCode(code);
          },
        );
        if (cancelled) controls.stop();
        else setStatus('scanning');
      } catch {
        stream?.getTracks().forEach((track) => track.stop());
        if (cancelled) return;

        setError(
          'Kamera tidak dapat dibuka. Periksa izin kamera atau gunakan kode manual.',
        );
        setStatus('error');
      }
    }

    void startCamera(video);
    return () => {
      cancelled = true;
      controls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onCode]);

  return (
    <div className="relative grid aspect-video w-full place-items-center overflow-hidden rounded-xl bg-[#172d27] text-white">
      <video
        ref={videoRef}
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 size-full object-cover"
      />
      {status === 'scanning' && (
        <div
          aria-hidden="true"
          className="pointer-events-none relative aspect-[2/1] w-3/4 rounded-xl border-2 border-white/85 shadow-[0_0_0_100vmax_#0005]"
        />
      )}
      {status === 'starting' && (
        <output className="relative rounded-lg bg-black/70 px-4 py-2 text-sm">
          Membuka kamera…
        </output>
      )}
      {status === 'error' && (
        <p
          role="alert"
          className="relative mx-4 max-w-xs rounded-lg bg-black/70 p-4 text-center text-sm"
        >
          {error}
        </p>
      )}
    </div>
  );
}
