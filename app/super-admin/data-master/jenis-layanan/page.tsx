'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Clock3, X } from 'lucide-react';
import MasterDataView from '@/components/admin/master-data-view';
import type { PengajuanVerifikasi } from '@/services/jenis-layanan.service';

type Row = { id: string; values: string[] };
type VerificationStatus = 'pending' | 'approved' | 'rejected';

function formatSubmittedDate(value?: string) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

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
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('pending');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `/api/super-admin/pengajuan-verifikasi?status=${status}`,
          { cache: 'no-store', signal: controller.signal },
        );
        const result = (await response.json().catch(() => null)) as
          | {
              success: boolean;
              message?: string;
              data?: { items: PengajuanVerifikasi[] };
            }
          | null;

        if (
          !response.ok ||
          !result?.success ||
          !Array.isArray(result.data?.items)
        ) {
          setError(result?.message ?? 'Gagal memuat pengajuan verifikasi.');
          return;
        }

        setRows(
          result.data.items.map((item, index) => ({
            id: item.jenisLayananId ?? `${item.namaIpp ?? 'ipp'}-${index}`,
            values: [
              item.jenisLayanan ?? '—',
              item.namaIpp ?? '—',
              item.kuotaHarian != null ? String(item.kuotaHarian) : '—',
              item.revision != null ? String(item.revision) : '—',
              formatSubmittedDate(item.submittedAt),
              item.statusVerifikasi ?? '—',
            ],
          })),
        );
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setError('Gagal memuat pengajuan verifikasi.');
      }
    }

    void load();
    return () => controller.abort();
  }, [status]);

  if (error) {
    return <NoticePanel message={error} />;
  }

  if (rows === null) {
    return <NoticePanel message="Memuat pengajuan verifikasi..." />;
  }

  return (
    <MasterDataView
      title="Master Jenis Layanan"
      description="Daftar pengajuan jenis layanan yang menunggu verifikasi."
      columns={[
        'Jenis Layanan',
        'IPP',
        'Kuota',
        'Sisa Kuota',
        'Tanggal Diajukan',
        'Status',
      ]}
      rows={rows}
      itemLabel="pengajuan"
      searchPlaceholder="Cari jenis layanan atau IPP"
      renderCell={(value, valueIndex) => {
        if (valueIndex !== 5) return value;
        if (value === 'pending') {
          return (
            <Clock3
              className="size-4 text-amber-600"
              aria-label="Pending"
            />
          );
        }
        if (value === 'approved') {
          return (
            <Check
              className="size-4 text-emerald-600"
              aria-label="Approved"
            />
          );
        }
        if (value === 'rejected') {
          return <X className="size-4 text-red-600" aria-label="Rejected" />;
        }
        return value;
      }}
      searchAction={
        <select
          value={status}
          onChange={(event) => {
            setRows(null);
            setError('');
            setStatus(event.target.value as VerificationStatus);
          }}
          aria-label="Filter status"
          className="h-9 min-w-36 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      }
      onRowClick={(row) =>
        router.push(
          `/super-admin/data-master/jenis-layanan/${encodeURIComponent(row.id)}?status=${status}`,
        )
      }
    />
  );
}
