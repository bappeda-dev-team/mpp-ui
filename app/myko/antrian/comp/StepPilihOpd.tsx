'use client';

import Image from 'next/image';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/admin/ui/button';
import { Card, CardContent } from '@/components/admin/ui/card';
import { Skeleton } from '@/components/admin/ui/skeleton';
import { useIpp } from '@/hooks/pengunjung/use-ipp';
import type { IppFindall } from './types/ipp';

export default function StepPilihOpd({
  selectedOPD,
  onSelect,
}: {
  selectedOPD: IppFindall | null;
  onSelect: (opd: IppFindall) => void;
}) {
  const { data: ippList, loading, error, refetch } = useIpp();
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase('id-ID');
  const filtered = ippList.filter((ipp) =>
    [ipp.ipp, ipp.singkatan, ipp.kodeGerai].some((value) =>
      value?.toLocaleLowerCase('id-ID').includes(query),
    ),
  );

  return (
    <section className="flex flex-1 flex-col gap-8">
      {loading && (
        <Card
          aria-live="polite"
          aria-busy="true"
          className="border-slate-200/80 bg-linear-to-b from-white to-slate-50/80 shadow-sm"
        >
          <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </span>
            <div className="flex flex-col gap-1.5">
              <p className="text-base font-semibold text-slate-900">
                Memuat daftar IPP
              </p>
              <p className="text-sm text-slate-500">Mohon tunggu sebentar...</p>
            </div>
            <div className="mt-2 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </div>
          </CardContent>
        </Card>
      )}

      {error && !loading && (
        <Card role="alert" className="border-red-200/80 bg-red-50/60 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-100 ring-1 ring-red-200">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </span>
            <div className="flex flex-col gap-1.5">
              <p className="text-base font-semibold text-slate-900">
                Gagal memuat daftar IPP
              </p>
              <p className="max-w-md text-sm text-red-700">{error}</p>
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={() => void refetch()}
              className="h-10 gap-2 rounded-xl px-4 text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              Coba Lagi
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && ippList.length === 0 && (
        <Card className="border-dashed border-slate-300 bg-slate-50">
          <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14 lg:py-16">
            <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
              Belum ada IPP tersedia
            </p>
          </CardContent>
        </Card>
      )}

      {!loading && !error && ippList.length > 0 && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari instansi atau kode gerai"
              placeholder="Cari instansi atau kode gerai"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-10 text-sm placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-primary"
            />
          </div>
          {filtered.length === 0 && (
            <output className="block rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
              Tidak ada instansi yang cocok dengan pencarian.
            </output>
          )}
          <ul className="grid gap-3 sm:grid-cols-2">
            {filtered.map((opd) => (
              <li key={opd.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect(opd)}
                  className={`group flex h-full min-h-24 w-full items-center gap-3 rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:border-primary/50 hover:bg-emerald-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${selectedOPD?.id === opd.id ? 'border-primary/50' : 'border-slate-200'}`}
                >
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#edf4f1] text-primary">
                    {opd.logoImg ? (
                      <Image
                        src={opd.logoImg}
                        alt=""
                        unoptimized
                        width={40}
                        height={40}
                        className="size-10 object-contain"
                      />
                    ) : (
                      <Building2 className="size-5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block wrap-anywhere font-semibold text-slate-950">
                      {opd.singkatan || opd.ipp}
                    </span>
                    {opd.ipp && opd.ipp !== opd.singkatan && (
                      <span className="mt-0.5 block text-sm leading-5 text-slate-600">
                        {opd.ipp}
                      </span>
                    )}
                    {opd.kodeGerai && (
                      <span className="mt-1 block text-xs font-medium text-primary">
                        Gerai {opd.kodeGerai}
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
