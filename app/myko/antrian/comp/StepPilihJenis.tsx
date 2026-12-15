'use client';

import Image from 'next/image';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  Users,
} from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
import { Input } from '@/components/admin/ui/input';
import { Skeleton } from '@/components/admin/ui/skeleton';
import { Label } from '@/components/admin/ui/label';
import { Progress } from '@/components/admin/ui/progress';
import type { JenisLayanan } from './types';
import { IppFindall } from './types/ipp';
import { JenisLayananFindall } from './types/jenis-layanan';
import { useJenisLayanan } from '@/hooks/pengunjung/use-jenis-layanan';

export default function StepPilihJenis({
  selectedOPD,
  jenisList: _jenisList,
  selectedJenis,
  tanggalKehadiran,
  onTanggalKehadiranChange,
  onSelect,
}: {
  selectedOPD: IppFindall;
  jenisList: JenisLayanan[];
  selectedJenis: JenisLayananFindall | null;
  tanggalKehadiran: string;
  onTanggalKehadiranChange: (value: string) => void;
  onSelect: (jenis: JenisLayananFindall) => void;
}) {
  const {
    data: JenisLayananList,
    loading,
    error,
    refetch,
  } = useJenisLayanan(selectedOPD.kodeIpp, {
    tanggal: tanggalKehadiran,
  });
  const bisaPilihJenis = tanggalKehadiran !== '';

  return (
    <section className="flex flex-1 flex-col gap-8">
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="p-6 sm:p-7 lg:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-col gap-3">
              <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                IPP Terpilih
              </CardDescription>
              <CardTitle className="text-3xl sm:text-4xl lg:text-5xl">
                {selectedOPD.singkatan}
              </CardTitle>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-xl font-bold text-white shadow-sm sm:h-20 sm:w-20 sm:text-2xl lg:h-24 lg:w-24 lg:text-3xl">
              {selectedOPD.logoImg ? (
                <Image
                  src={selectedOPD.logoImg || ''}
                  alt={selectedOPD.singkatan ?? null}
                  unoptimized
                  width={150}
                  height={150}
                  style={{ objectFit: 'contain' }}
                />
              ) : (
                <span className="text-sm">
                  {selectedOPD.singkatan?.slice(0, 3) || 'IPP'}
                </span>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardContent className="flex flex-col gap-3 px-6 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8">
          <Label
            htmlFor="tanggalKehadiran"
            className="flex items-center gap-2 text-lg font-medium text-slate-900 sm:text-xl"
          >
            <CalendarDays className="h-5 w-5 text-primary" />
            Tanggal Kehadiran
          </Label>
          <Input
            id="tanggalKehadiran"
            type="date"
            value={tanggalKehadiran}
            onChange={(event) => onTanggalKehadiranChange(event.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:h-16 sm:text-xl"
          />
          {!bisaPilihJenis && (
            <div className="w-full rounded-lg bg-red-700 px-4 py-2 text-center text-sm font-medium text-white sm:text-base">
              Pilih tanggal kehadiran terlebih dahulu sebelum memilih jenis
              layanan.
            </div>
          )}
          <p className="text-base text-slate-600 sm:text-lg">
            Pilih tanggal Anda akan hadir, lalu pilih jenis layanan yang
            dibutuhkan.
          </p>
        </CardContent>
      </Card>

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
                Memuat jenis layanan
              </p>
              <p className="text-sm text-slate-500">Mohon tunggu sebentar...</p>
            </div>
            <div className="mt-2 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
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
                Gagal memuat jenis layanan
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

      <div
        className={`grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 ${loading || error ? 'hidden' : ''}`}
      >
        {JenisLayananList.map((jenis) => {
          const isSelected = selectedJenis?.id === jenis.id;
          const isAktif = jenis.status === 'aktif';
          const kuotaPercent =
            jenis.kuota > 0
              ? Math.min(
                  100,
                  Math.round((jenis.kuotaTerpakai / jenis.kuota) * 100),
                )
              : 0;
          const bisaDipilih = bisaPilihJenis && jenis.sisaKuota > 0;
          const interactionClass = bisaDipilih
            ? 'cursor-pointer hover:border-primary/40 focus-within:ring-2 focus-within:ring-primary/30'
            : '';
          const selectionClass = isSelected
            ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20'
            : `border-slate-200 bg-white${bisaDipilih ? ' hover:border-slate-300' : ''}`;
          return (
            <Card
              key={jenis.id}
              className={`group relative border-2 transition-all duration-200 ${interactionClass} ${selectionClass}`}
            >
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`Pilih jenis layanan ${jenis.jenisLayanan}`}
                disabled={!bisaDipilih}
                onClick={() => onSelect(jenis)}
                className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none"
              />
              <CardHeader className="flex flex-col gap-2 px-5 pt-5">
                <div className="flex w-full items-start justify-between gap-2">
                  <Badge
                    variant={isAktif ? 'default' : 'destructive'}
                    className={`px-3 py-1 text-sm capitalize sm:text-base ${isAktif ? 'bg-emerald-600 text-white' : ''}`}
                  >
                    {jenis.status}
                  </Badge>
                  {isSelected && (
                    <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />
                  )}
                </div>
                <CardTitle className="text-lg leading-snug sm:text-xl">
                  {jenis.jenisLayanan || 'Jenis layanan tidak diketahui'}
                </CardTitle>
                <CardDescription className="text-base text-slate-500 sm:text-lg">
                  {jenis.namaIpp}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 px-5 pb-5">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                  <span className="font-medium text-slate-700">Kode Gerai</span>
                  <span className="font-semibold tracking-wide text-slate-900">
                    {jenis.kodeGerai}
                  </span>
                </div>

                <div className="flex flex-col gap-2 rounded-xl bg-slate-50 px-4 py-3 sm:px-5 sm:py-4">
                  <div className="flex items-center justify-between text-base sm:text-lg lg:text-xl">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <Users className="h-5 w-5 sm:h-6 sm:w-6" />
                      Sisa Kuota
                    </span>
                    <span
                      className={`font-semibold ${jenis.sisaKuota > 0 ? 'text-slate-900' : 'text-red-600'}`}
                    >
                      {jenis.sisaKuota} / {jenis.kuota}
                    </span>
                  </div>
                  <Progress value={kuotaPercent} />
                  <span className="text-sm text-slate-500 sm:text-base">
                    {jenis.kuotaTerpakai} kuota terpakai
                  </span>
                </div>

                {jenis.jadwal.length > 0 && (
                  <div className="flex flex-col gap-2 rounded-xl bg-blue-50 px-4 py-3 sm:px-5 sm:py-4">
                    {jenis.jadwal.map((jadwal) => (
                      <div
                        key={jadwal.hari}
                        className="flex items-center justify-between gap-2 text-sm sm:text-base lg:text-lg"
                      >
                        <span className="flex items-center gap-2 font-medium text-blue-900">
                          <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                          {jadwal.hari}
                        </span>
                        <span className="font-semibold text-blue-900">
                          {jadwal.jamBuka || '-'} - {jadwal.jamTutup || '-'} WIB
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className={`inline-flex h-11 items-center self-start rounded-lg border px-3 text-sm font-semibold ${isSelected ? 'border-primary bg-primary text-white' : bisaDipilih ? 'border-primary/25 text-primary' : 'border-slate-200 bg-slate-50 text-slate-500'}`}
                >
                  {isSelected
                    ? 'Terpilih'
                    : !bisaPilihJenis
                      ? 'Pilih tanggal dulu'
                      : jenis.sisaKuota > 0
                        ? 'Pilih jenis layanan'
                        : 'Kuota habis'}
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!loading && !error && JenisLayananList.length === 0 && (
        <Card className="border-dashed border-slate-300 bg-slate-50">
          <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14 lg:py-16">
            <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
              Tidak ada jenis layanan tersedia untuk IPP ini
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
