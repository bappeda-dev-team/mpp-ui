'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type {
  JenisLayananByIpp,
  LayananByJenis,
} from '@/services/jenis-layanan.service';
import JenisLayananDetail from '@/app/admin-ipp/data-master/jenis-layanan/_components/jenis-layanan/jenis-layanan-detail-view';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; item: JenisLayananByIpp; layanan: LayananByJenis[] };

function NoticePanel({ message }: { message: string }) {
  return (
    <div className="space-y-7">
      <Link
        href="/super-admin/data-master/jenis-layanan"
        className="interactive inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-primary hover:bg-muted"
      >
        <ArrowLeft size={15} aria-hidden="true" /> Kembali
      </Link>
      <section className="rounded-xl border border-table-nav-border bg-white px-6 py-16 text-center text-sm text-muted-foreground">
        {message}
      </section>
    </div>
  );
}

export default function ServiceTypeDetailPage() {
  const params = useParams<{ idJenisLayanan: string }>();
  const idJenisLayanan = params.idJenisLayanan;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  async function verifyService(status: 'approved' | 'rejected', catatan: string) {
    const response = await fetch('/api/super-admin/jenis-layanan/verifikasi', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: idJenisLayanan,
        status_verifikasi: status,
        catatan,
      }),
    });
    const result = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!response.ok || !result?.success) {
      throw new Error(result?.message ?? 'Gagal memverifikasi layanan.');
    }

    setReloadKey((key) => key + 1);
  }

  useEffect(() => {
    if (!idJenisLayanan) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `/api/super-admin/jenis-layanan/${encodeURIComponent(idJenisLayanan)}`,
          { cache: 'no-store', signal: controller.signal },
        );
        const result = (await response.json().catch(() => null)) as
          | {
              success: boolean;
              message?: string;
              data?: { item: JenisLayananByIpp; layanan: LayananByJenis[] };
            }
          | null;

        if (!response.ok || !result?.success || !result.data) {
          setState({
            status: 'error',
            message:
              result?.message ||
              'Gagal memuat detail jenis layanan. Silakan coba lagi nanti.',
          });
          return;
        }

        setState({ status: 'ready', ...result.data });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({
          status: 'error',
          message: 'Gagal memuat detail jenis layanan. Silakan coba lagi nanti.',
        });
      }
    }

    void load();
    return () => controller.abort();
  }, [idJenisLayanan, reloadKey]);

  if (state.status === 'loading') {
    return <NoticePanel message="Memuat detail jenis layanan..." />;
  }

  if (state.status === 'error') {
    return <NoticePanel message={state.message} />;
  }

  return (
    <JenisLayananDetail
      item={state.item}
      layanan={state.layanan}
      listHref="/super-admin/data-master/jenis-layanan"
      showSubmissionAction={false}
      showVerificationAction
      readOnly
      onVerify={verifyService}
      onRefresh={() => setReloadKey((key) => key + 1)}
    />
  );
}
