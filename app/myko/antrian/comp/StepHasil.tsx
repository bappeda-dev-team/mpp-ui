'use client';

import { formatEstimasi } from './utils';

import { ArrowRight, CheckCircle2, Printer } from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/admin/ui/card';
import { Separator } from '@/components/admin/ui/separator';
import type { AntrianResult } from './types';
import { QRCodeSVG } from 'qrcode.react';
import TiketKunjunganCetak from './TiketKunjunganCetak';

export default function StepHasil({
  results,
  visitCode: _visitCode,
  qrCodeDataUrl,
  onPrint,
  onLanjutRating,
}: {
  results: AntrianResult[];
  visitCode: string;
  qrCodeDataUrl: string;
  onPrint: () => void;
  onLanjutRating: () => void;
}) {
  const firstResult = results[0];
  if (!firstResult) return null;

  const tanggalKehadiran = new Date(
    firstResult.formData.tanggalKehadiran,
  ).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <TiketKunjunganCetak
        results={results}
        tanggalKehadiran={tanggalKehadiran}
        qrCodeDataUrl={qrCodeDataUrl}
      />
      <section className="flex flex-1 flex-col items-center justify-center gap-8 print:hidden">
        <Card className="w-full max-w-5xl border-2 border-emerald-200 bg-white shadow-xl print:shadow-none">
          <CardHeader className="flex flex-col items-center gap-2 px-4 py-5 text-center sm:px-7 sm:py-7 print:py-5">
            <div className="grid size-12 place-items-center rounded-full bg-emerald-100 sm:size-14 print:hidden">
              <CheckCircle2 className="size-7 text-emerald-700 sm:size-8" />
            </div>

            <div className="flex flex-col items-center gap-4">
              <CardDescription className="text-sm font-semibold leading-5 text-emerald-700">
                Pendaftaran berhasil
              </CardDescription>
              <CardTitle className="wrap-anywhere text-xl font-semibold leading-snug sm:text-2xl">
                {results.length > 1
                  ? `${results.length} Layanan`
                  : firstResult.opd.ipp}
              </CardTitle>
            </div>

            <div className="flex w-full flex-col items-center gap-5 rounded-2xl border border-emerald-100 bg-linear-to-b from-emerald-50 to-white p-3.5 sm:p-6">
              <div className="flex w-fit max-w-full flex-col items-center gap-2 rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200 sm:p-5">
                {qrCodeDataUrl && (
                  <QRCodeSVG
                    value={qrCodeDataUrl}
                    size={200}
                    className="h-auto max-w-full"
                    level="M"
                    marginSize={2}
                  />
                )}
                <span className="text-sm font-medium leading-5 text-slate-600">
                  Pindai kode QR saat tiba di lokasi
                </span>
              </div>

              <Separator className="w-full max-w-3xl" />

              <div className="grid w-full max-w-3xl grid-cols-1 gap-5">
                {results.map((result, index) => (
                  <div
                    key={result.layanan.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="flex flex-col gap-4 bg-slate-950 p-4 text-white">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-sm font-semibold">
                          {index + 1}
                        </span>
                        <div>
                          <p className="wrap-anywhere text-sm leading-5 text-slate-300">
                            {result.opd.ipp}
                          </p>
                          <p className="wrap-anywhere text-base font-semibold leading-6 sm:text-lg">
                            {result.layanan.layanan}
                          </p>
                        </div>
                      </div>
                      {/* <span className="tabular w-fit rounded-xl bg-emerald-400/15 px-4 py-2 text-2xl font-semibold tracking-tight text-emerald-300 sm:text-3xl">
                      {result.nomorAntrian}
                    </span> */}
                    </div>
                    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm leading-5 text-slate-600">
                          Jenis Layanan
                        </span>
                        <span className="wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                          {result.jenisLayanan.jenisLayanan}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm leading-5 text-slate-600">
                          Kode booking untuk check-in
                        </span>
                        <span className="wrap-anywhere font-mono text-lg font-semibold leading-6 text-primary">
                          {result.kodeAntrian}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm leading-5 text-slate-600">
                          Kode Layanan
                        </span>
                        <span className="wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                          {result.layanan.kodeGerai}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm leading-5 text-slate-600">
                          Estimasi Waktu
                        </span>
                        <span className="wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                          {formatEstimasi(result.layanan.estimasiDurasi) || '–'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:col-span-2 sm:px-6 sm:py-6">
                  <span className="text-sm font-semibold leading-5 text-slate-700">
                    Data Pemohon
                  </span>
                  <div className="flex flex-col gap-2 text-left wrap-anywhere text-sm leading-6 text-slate-700 sm:text-base">
                    <span>
                      <span className="font-medium text-slate-900">Nama:</span>{' '}
                      {firstResult.formData.nama}
                    </span>
                    <span>
                      <span className="font-medium text-slate-900">NIK:</span>{' '}
                      {firstResult.formData.nik}
                    </span>
                    <span>
                      <span className="font-medium text-slate-900">
                        Jenis Kelamin:
                      </span>{' '}
                      {firstResult.formData.jenis_kelamin === 'laki-laki'
                        ? 'Laki-laki'
                        : 'Perempuan'}
                    </span>
                    <span>
                      <span className="font-medium text-slate-900">
                        Alamat:
                      </span>{' '}
                      {firstResult.formData.alamat}
                    </span>
                    <span>
                      <span className="font-medium text-slate-900">TTL:</span>{' '}
                      {firstResult.formData.tempat_lahir},{' '}
                      {new Date(
                        firstResult.formData.tanggal_lahir,
                      ).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    <span>
                      <span className="font-medium text-slate-900">Email:</span>{' '}
                      {firstResult.formData.email}
                    </span>
                    <span>
                      <span className="font-medium text-slate-900">
                        No. Telepon:
                      </span>{' '}
                      {firstResult.formData.nomor_telepon}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                  <span className="text-sm font-semibold leading-5 text-slate-700">
                    Tanggal Pengambilan
                  </span>
                  <span className="wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                    {firstResult.tanggal}
                  </span>
                </div>

                <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-green-500 sm:px-6 sm:py-6">
                  <span className="text-sm font-semibold leading-5 text-slate-700">
                    Tanggal Kehadiran
                  </span>
                  <span className="wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                    {tanggalKehadiran}
                  </span>
                </div>

                {/* <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                <span className="text-sm font-semibold leading-5 text-slate-700">
                  Waktu Pengambilan
                </span>
                <span className="wrap-anywhere text-base font-semibold leading-6 text-slate-900">{firstResult.waktu} WIB</span>
              </div> */}
              </div>

              <p className="max-w-3xl text-center text-sm leading-6 text-slate-600 sm:text-base">
                Harap simpan atau cetak seluruh nomor antrian ini. Setiap
                layanan memiliki urutan panggilan masing-masing sesuai loketnya.
              </p>
            </div>
          </CardHeader>

          <CardContent className="flex flex-wrap items-center justify-center gap-2 px-4 pb-5 sm:px-7 sm:pb-7 print:hidden">
            <Button
              variant="outline"
              size="lg"
              onClick={onPrint}
              className="h-11 gap-2 px-4 text-sm font-medium"
            >
              <Printer className="size-4" />
              Cetak / Simpan PDF
            </Button>

            <Button
              size="lg"
              onClick={onLanjutRating}
              className="h-11 gap-2 px-4 text-sm font-medium"
            >
              Selesai
              <ArrowRight className="size-4" />
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
