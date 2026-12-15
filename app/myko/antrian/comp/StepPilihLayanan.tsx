'use client';

import type { ReactNode } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileText,
  Loader2,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import { RichContent } from '@/components/admin/standard-pelayanan-table';
import { useLayanan } from '@/hooks/pengunjung/use-layanan';
import type { IppFindall } from './types/ipp';
import type { JenisLayananFindall } from './types/jenis-layanan';
import type { LayananFindall } from './types/layanan';
import { formatEstimasi } from './utils';

function ServiceContent({
  value,
  ordered = false,
}: {
  value?: string | string[];
  ordered?: boolean;
}) {
  const entries = (Array.isArray(value) ? value : [value ?? ''])
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (entries.length === 0)
    return <p className="text-slate-500">Belum tersedia.</p>;

  if (entries.some((entry) => /<[a-z][\s\S]*>/i.test(entry))) {
    return (
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <RichContent key={index} value={entry} />
        ))}
      </div>
    );
  }

  if (!Array.isArray(value))
    return <p className="whitespace-pre-line wrap-anywhere">{value}</p>;

  const List = ordered ? 'ol' : 'ul';
  return (
    <List
      className={`space-y-1.5 pl-5 ${ordered ? 'list-decimal' : 'list-disc'}`}
    >
      {entries.map((entry, index) => (
        <li key={index} className="whitespace-pre-line wrap-anywhere">
          {entry}
        </li>
      ))}
    </List>
  );
}

function DetailBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">
      <h4 className="mb-2 font-semibold text-slate-900">{title}</h4>
      <div className="text-sm leading-6 text-slate-700">{children}</div>
    </section>
  );
}

export default function StepPilihLayanan({
  selectedOPD,
  selectedJenis,
  selectedLayanan,
  onSelect,
}: {
  selectedOPD: IppFindall;
  selectedJenis: JenisLayananFindall;
  selectedLayanan: LayananFindall | null;
  onSelect: (layanan: LayananFindall) => void;
}) {
  const { data, loading, error, refetch } = useLayanan(selectedJenis.id);

  return (
    <section className="space-y-4">
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
        <span className="font-semibold text-primary">
          {selectedOPD.singkatan || selectedOPD.ipp}
        </span>
        <span aria-hidden="true">/</span>
        {selectedJenis.jenisLayanan}
      </p>

      {loading ? (
        <output className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <Loader2
            className="size-5 animate-spin text-primary"
            aria-hidden="true"
          />{' '}
          Memuat daftar layanan…
        </output>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-6"
        >
          <p className="flex items-center gap-2 font-semibold text-red-800">
            <AlertCircle className="size-5" aria-hidden="true" /> Gagal memuat
            daftar layanan
          </p>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Button
            variant="outline"
            type="button"
            className="mt-4"
            onClick={() => void refetch()}
          >
            <RefreshCw aria-hidden="true" /> Coba lagi
          </Button>
        </div>
      ) : data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
          Belum ada layanan untuk jenis ini. Kembali untuk memilih jenis layanan
          lain.
        </p>
      ) : (
        data.map((layanan) => {
          const { persyaratan, standarPelayanan: standar } = layanan;
          const jadwal = layanan.jadwal ?? [];
          const waktu =
            standar?.waktuPenyelesaian?.trim() ||
            formatEstimasi(layanan.estimasiDurasi);
          const name = layanan.layanan || 'Layanan';
          return (
            <article
              key={layanan.id}
              className={`min-w-0 overflow-hidden rounded-2xl border bg-white shadow-sm ${selectedLayanan?.id === layanan.id ? 'border-primary/50' : 'border-slate-200'}`}
            >
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div className="min-w-0">
                  <h3 className="wrap-anywhere text-lg font-semibold text-slate-950 sm:text-xl">
                    {name}
                  </h3>
                  {layanan.deskripsi?.trim() && (
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {layanan.deskripsi}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-700">
                    {waktu && (
                      <span className="inline-flex max-w-full items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5">
                        <Clock3
                          className="size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="wrap-anywhere">{waktu}</span>
                      </span>
                    )}
                    {standar?.biaya?.trim() && (
                      <span className="inline-flex max-w-full items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5">
                        <Wallet
                          className="size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="wrap-anywhere">{standar.biaya}</span>
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  type="button"
                  className="h-11 shrink-0 self-start"
                  aria-label={`Pilih layanan ${name}`}
                  onClick={() => onSelect(layanan)}
                >
                  Pilih layanan <ArrowRight aria-hidden="true" />
                </Button>
              </div>

              <details className="group border-t border-slate-200 bg-slate-50/70">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <ClipboardList className="size-4" aria-hidden="true" />
                    Standar pelayanan dan jadwal
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="grid gap-6 border-t border-slate-200 bg-white px-5 py-5 sm:px-6 xl:grid-cols-[minmax(0,1fr)_minmax(10rem,0.42fr)]">
                  <div className="min-w-0 space-y-5 divide-y divide-slate-100 [&>section+section]:pt-5">
                    <DetailBlock title="Persyaratan">
                      <ServiceContent
                        value={
                          persyaratan?.uraian || persyaratan?.permohonanBaru
                        }
                      />
                      {Boolean(persyaratan?.perpanjanganIzin?.length) && (
                        <>
                          <p className="mt-3 font-semibold">
                            Perpanjangan izin
                          </p>
                          <ServiceContent
                            value={persyaratan?.perpanjanganIzin}
                          />
                        </>
                      )}
                    </DetailBlock>
                    <DetailBlock title="Tata cara">
                      <ServiceContent value={standar?.tataCara} ordered />
                    </DetailBlock>
                    <DetailBlock title="Pengelolaan pengaduan">
                      <ServiceContent value={standar?.pengelolaanPengaduan} />
                    </DetailBlock>
                  </div>
                  <aside className="min-w-0 space-y-4 rounded-xl bg-slate-50 p-4">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <CalendarDays
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />{' '}
                      Jadwal layanan
                    </h4>
                    {jadwal.length > 0 ? (
                      <dl className="divide-y divide-slate-200 text-sm">
                        {jadwal.map(({ hari, jamBuka, jamTutup }, index) => (
                          <div
                            key={index}
                            className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2"
                          >
                            <dt className="font-medium text-slate-900">
                              {hari}
                            </dt>
                            <dd className="whitespace-nowrap tabular-nums text-slate-600">
                              {jamBuka?.slice(0, 5) || '–'}–
                              {jamTutup?.slice(0, 5) || '–'}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="text-sm text-slate-500">
                        Belum ada jadwal.
                      </p>
                    )}
                    {standar?.produkLayanan?.trim() && (
                      <section className="border-t border-slate-200 pt-3">
                        <h4 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-900">
                          <FileText
                            className="size-4 text-primary"
                            aria-hidden="true"
                          />{' '}
                          Produk layanan
                        </h4>
                        <div className="text-sm text-slate-700">
                          <ServiceContent value={standar.produkLayanan} />
                        </div>
                      </section>
                    )}
                  </aside>
                </div>
              </details>
            </article>
          );
        })
      )}
    </section>
  );
}
