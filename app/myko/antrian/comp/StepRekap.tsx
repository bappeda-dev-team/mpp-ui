"use client"

import { Clock3, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/admin/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import type { DataAntrian, PilihanLayanan } from "./types"

export default function StepRekap({
  pilihan,
  formData,
  onRemove,
  onTambahLayanan,
}: {
  pilihan: PilihanLayanan[]
  formData: DataAntrian
  onRemove: (id: string) => void
  onTambahLayanan: () => void
}) {
  const totalEstimasi = pilihan.reduce((total, item) => total + (item.layanan.estimasiDurasi ?? 0), 0)

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8">
      <Card className="w-full max-w-5xl border-slate-200 bg-white shadow-lg">
        <CardHeader className="flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <div className="flex flex-col gap-4">
            <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
              Rekapitulasi Kunjungan
            </CardDescription>
            <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Periksa Kembali Layanan Anda
            </CardTitle>
            <p className="text-lg text-slate-600 sm:text-xl">
              {pilihan.length > 0
                ? `${pilihan.length} layanan dalam satu kunjungan. Anda masih dapat menambah atau menghapus layanan sebelum nomor antrian diterbitkan.`
                : "Belum ada layanan yang dipilih. Tambahkan layanan terlebih dahulu."}
            </p>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-8 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-12 lg:pb-14">
          <div className="flex flex-col gap-4">
            {pilihan.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-900 text-base font-semibold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base">
                      {item.opd.singkatan} • {item.jenisLayanan.jenisLayanan}
                    </span>
                    <p className="mt-1 truncate text-xl font-semibold text-slate-900 sm:text-2xl">
                      {item.layanan.layanan}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 sm:text-base">
                      <span>Kode: {item.layanan.kodeGerai}</span>
                      {item.layanan.estimasiDurasi !== undefined && (
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-4 w-4" /> ± {item.layanan.estimasiDurasi} menit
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
                <p className="text-lg text-slate-600">Keranjang kunjungan masih kosong.</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onTambahLayanan}
                className="h-12 gap-2 px-5 text-base font-medium"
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
            <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
              Isian Formulir
            </span>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">Nama Lengkap</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">{formData.nama}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">NIK</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">{formData.nik}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">Jenis Kelamin</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                  {formData.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">Tempat, Tanggal Lahir</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                  {formData.tempat_lahir},{" "}
                  {new Date(formData.tanggal_lahir).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">Email</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">{formData.email}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">Nomor Telepon</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">{formData.nomor_telepon}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base text-slate-500 sm:text-lg">Tanggal Kehadiran</span>
                <span className="text-lg font-semibold text-green-600 sm:text-xl">
                  {new Date(formData.tanggalKehadiran).toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-base text-slate-500 sm:text-lg">Alamat</span>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">{formData.alamat}</span>
              </div>
            </div>
          </div>

          <p className="text-base text-slate-600 sm:text-lg">
            Jika daftar layanan sudah benar, lanjutkan untuk mengambil nomor antrian Anda.
          </p>
        </CardContent>
      </Card>
    </section>
  )
}
