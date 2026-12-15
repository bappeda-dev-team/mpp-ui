'use client';

import { Clock3, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/admin/ui/card';
import { formatEstimasi } from './utils';
import type { DataAntrian, PilihanLayanan } from './types';

const summaryLabelClass = 'text-sm font-medium leading-5 text-slate-600';
const summaryValueClass =
  'wrap-anywhere text-base font-semibold leading-6 text-slate-900';

export default function StepRekap({
  pilihan,
  formData,
  onRemove,
  onTambahLayanan,
}: {
  pilihan: PilihanLayanan[];
  formData: DataAntrian;
  onRemove: (id: string) => void;
  onTambahLayanan: () => void;
}) {
  const estimates = pilihan.map(({ layanan }) => layanan.estimasiDurasi);
  const totalEstimasi = estimates.every((value) => typeof value === 'number')
    ? estimates.reduce<number>(
        (total, value) => total + (typeof value === 'number' ? value : 0),
        0,
      )
    : 0;

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8">
      <Card className="w-full max-w-5xl border-slate-200 bg-white shadow-lg">
        <CardHeader className="flex flex-col gap-4 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col gap-1">
            <CardDescription className="text-sm font-medium leading-5 text-slate-600">
              Rekapitulasi Kunjungan
            </CardDescription>
            <CardTitle className="text-xl font-semibold leading-snug sm:text-2xl">
              Periksa Kembali Layanan Anda
            </CardTitle>
            <p className="max-w-prose text-sm leading-6 text-slate-600 sm:text-base">
              {pilihan.length > 0
                ? `${pilihan.length} layanan dalam satu kunjungan. Anda masih dapat menambah atau menghapus layanan sebelum nomor antrian diterbitkan.`
                : 'Belum ada layanan yang dipilih. Tambahkan layanan terlebih dahulu.'}
            </p>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-5 px-5 pb-6 sm:px-7 sm:pb-7">
          <div className="flex flex-col gap-4">
            {pilihan.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <span className="text-sm font-medium leading-5 text-slate-600">
                      {item.opd.singkatan} • {item.jenisLayanan.jenisLayanan}
                    </span>
                    <p className="mt-0.5 wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                      {item.layanan.layanan}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-5 text-slate-600">
                      <span>Kode: {item.layanan.kodeGerai}</span>
                      {formatEstimasi(item.layanan.estimasiDurasi) && (
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-4 w-4" />{' '}
                          {formatEstimasi(item.layanan.estimasiDurasi)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onRemove(item.id)}
                  className="h-11 shrink-0 gap-2 self-start px-4 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 sm:self-auto"
                >
                  <Trash2 className="h-4 w-4" />
                  Hapus
                </Button>
              </div>
            ))}

            {pilihan.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <p className="text-sm leading-6 text-slate-600">
                  Keranjang kunjungan masih kosong.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onTambahLayanan}
                className="h-11 gap-2 px-4 text-sm font-medium"
              >
                <Plus className="h-5 w-5" />
                Tambah layanan lain
              </Button>
              {totalEstimasi > 0 && (
                <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                  Total estimasi ± {totalEstimasi} menit
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-6 sm:py-6">
            <span className="text-sm font-medium leading-5 text-slate-600 lg:text-lg">
              Isian Formulir
            </span>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>Nama Lengkap</span>
                <span className={summaryValueClass}>{formData.nama}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>NIK</span>
                <span className={summaryValueClass}>{formData.nik}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>Jenis Kelamin</span>
                <span className={summaryValueClass}>
                  {formData.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>Tempat, Tanggal Lahir</span>
                <span className={summaryValueClass}>
                  {formData.tempat_lahir},{' '}
                  {new Date(formData.tanggal_lahir).toLocaleDateString(
                    'id-ID',
                    {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    },
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>Email</span>
                <span className={summaryValueClass}>{formData.email}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>Nomor Telepon</span>
                <span className={summaryValueClass}>
                  {formData.nomor_telepon}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className={summaryLabelClass}>Tanggal Kehadiran</span>
                <span className={`${summaryValueClass} text-primary`}>
                  {new Date(formData.tanggalKehadiran).toLocaleDateString(
                    'id-ID',
                    {
                      weekday: 'long',
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    },
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <span className={summaryLabelClass}>Alamat</span>
                <span className={summaryValueClass}>{formData.alamat}</span>
              </div>
            </div>
          </div>

          <p className="text-sm leading-6 text-slate-600">
            Jika daftar layanan sudah benar, lanjutkan untuk mengambil nomor
            antrian Anda.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
