'use client';

import { useEffect, useState } from 'react';
import type { JenisLayananByIpp } from '@/services/jenis-layanan.service';
import JenisLayananView from './_components/master-jenis-layanan/master-jenis-layanan-view';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      items: JenisLayananByIpp[];
      kodeIpp: string;
      ippName: string;
    };

function NoticePanel({ message }: { message: string }) {
  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">
          Master Jenis Layanan
        </h1>
      </header>
      <section className="rounded-xl border border-table-nav-border bg-white px-6 py-16 text-center text-sm text-muted-foreground">
        {message}
      </section>
    </div>
  );
}

export default function MasterServiceTypesPage() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('/api/admin-ipp/jenis-layanan', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const result = (await response.json().catch(() => null)) as
          | {
              success: boolean;
              message?: string;
              data?: {
                items: JenisLayananByIpp[];
                kodeIpp: string;
                ippName: string;
              };
            }
          | null;

        if (!response.ok || !result?.success || !result.data) {
          setState({
            status: 'error',
            message:
              result?.message ||
              'Gagal memuat data jenis layanan. Silakan coba lagi nanti.',
          });
          return;
        }

        setState({ status: 'ready', ...result.data });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({
          status: 'error',
          message: 'Gagal memuat data jenis layanan. Silakan coba lagi nanti.',
        });
      }
    }

    void load();
    return () => controller.abort();
  }, [reloadKey]);

  if (state.status === 'loading') {
    return <NoticePanel message="Memuat data jenis layanan..." />;
  }

  if (state.status === 'error') {
    return <NoticePanel message={state.message} />;
  }

  return (
    <JenisLayananView
      items={state.items}
      kodeIpp={state.kodeIpp}
      ippName={state.ippName}
      onRefresh={() => setReloadKey((key) => key + 1)}
    />
  );
}
