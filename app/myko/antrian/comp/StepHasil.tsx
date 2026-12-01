"use client"

import Image from "next/image"
import { ArrowRight, CheckCircle2, Printer } from "lucide-react"
import { Button } from "@/components/admin/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Separator } from "@/components/admin/ui/separator"
import type { AntrianResult } from "./types"
import { QRCodeSVG } from 'qrcode.react'

export default function StepHasil({
  results,
  visitCode: _visitCode,
  qrCodeDataUrl,
  onPrint,
  onLanjutRating,
}: {
  results: AntrianResult[]
  visitCode: string
  qrCodeDataUrl: string
  onPrint: () => void
  onLanjutRating: () => void
}) {
  const firstResult = results[0]
  if (!firstResult) return null

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8 print:flex-1 print:justify-start">
      <Card className="w-full max-w-5xl border-2 border-emerald-200 bg-white shadow-xl print:shadow-none">
        <CardHeader className="flex flex-col items-center gap-6 px-6 py-10 text-center sm:px-10 sm:py-14 lg:px-14 lg:py-16 print:py-8">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 shadow-sm sm:h-28 sm:w-28 lg:h-32 lg:w-32 print:hidden">
            <CheckCircle2 className="h-14 w-14 text-emerald-600 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
          </div>

          <div className="flex flex-col items-center gap-4">
            <CardDescription className="text-lg uppercase tracking-[0.2em] text-emerald-700 sm:text-xl">
              pendaftaran Berhasil
            </CardDescription>
            <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {results.length > 1 ? `${results.length} Layanan` : firstResult.opd.ipp}
            </CardTitle>
          </div>

          <div className="flex w-full flex-col items-center gap-8 rounded-3xl border border-emerald-100 bg-linear-to-b from-emerald-50 to-white px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
            <div className="flex flex-col items-center gap-4 rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-8">
              {qrCodeDataUrl && (
                <QRCodeSVG
                  value={qrCodeDataUrl}
                  size={200}
                  level="M"
                  marginSize={2}
                />
              )}
              <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base">
                Scan QR Code Kunjungan di lokasi
              </span>
            </div>

            <Separator className="w-full max-w-3xl" />

            <div className="grid w-full max-w-3xl grid-cols-1 gap-5">
              {results.map((result, index) => (
                <div
                  key={result.kodeAntrian}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-4 bg-slate-950 px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6">
                    <div className="flex items-center gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-base font-semibold">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm text-slate-400">{result.opd.ipp}</p>
                        <p className="text-xl font-semibold sm:text-2xl">{result.layanan.layanan}</p>
                      </div>
                    </div>
                    {/* <span className="tabular w-fit rounded-xl bg-emerald-400/15 px-4 py-2 text-2xl font-semibold tracking-tight text-emerald-300 sm:text-3xl">
                      {result.nomorAntrian}
                    </span> */}
                  </div>
                  <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-slate-500">Jenis Layanan</span>
                      <span className="text-base font-semibold text-slate-900">{result.jenisLayanan.jenisLayanan}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-slate-500">Kode Antrian</span>
                      <span className="text-base font-semibold text-slate-900">{result.kodeAntrian}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-slate-500">Kode Layanan</span>
                      <span className="text-base font-semibold text-slate-900">{result.layanan.kodeGerai}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-slate-500">Estimasi Waktu</span>
                      <span className="text-base font-semibold text-slate-900">
                        {result.layanan.estimasiDurasi !== undefined
                          ? `± ${result.layanan.estimasiDurasi} menit`
                          : "-"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:col-span-2 sm:px-6 sm:py-6">
                <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                  Data Pemohon
                </span>
                <div className="flex flex-col gap-2 text-left text-base text-slate-700 sm:text-lg lg:text-xl">
                  <span>
                    <span className="font-medium text-slate-900">Nama:</span> {firstResult.formData.nama}
                  </span>
                  <span>
                    <span className="font-medium text-slate-900">NIK:</span> {firstResult.formData.nik}
                  </span>
                  <span>
                    <span className="font-medium text-slate-900">Jenis Kelamin:</span>{" "}
                    {firstResult.formData.jenis_kelamin === "laki-laki" ? "Laki-laki" : "Perempuan"}
                  </span>
                  <span>
                    <span className="font-medium text-slate-900">Alamat:</span> {firstResult.formData.alamat}
                  </span>
                  <span>
                    <span className="font-medium text-slate-900">TTL:</span> {firstResult.formData.tempat_lahir},{" "}
                    {new Date(firstResult.formData.tanggal_lahir).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <span>
                    <span className="font-medium text-slate-900">Email:</span> {firstResult.formData.email}
                  </span>
                  <span>
                    <span className="font-medium text-slate-900">No. Telepon:</span> {firstResult.formData.nomor_telepon}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                  Tanggal Pengambilan
                </span>
                <span className="text-lg font-medium text-slate-900 sm:text-xl lg:text-2xl">{firstResult.tanggal}</span>
              </div>

              <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-green-500 sm:px-6 sm:py-6">
                <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                  Tanggal Kehadiran
                </span>
                <span className="text-lg font-medium text-slate-900 sm:text-xl lg:text-2xl">
                  {new Date(firstResult.formData.tanggalKehadiran).toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              {/* <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                  Waktu Pengambilan
                </span>
                <span className="text-lg font-medium text-slate-900 sm:text-xl lg:text-2xl">{firstResult.waktu} WIB</span>
              </div> */}
            </div>

            <p className="max-w-3xl text-center text-base text-slate-600 sm:text-lg lg:text-xl">
              Harap simpan atau cetak seluruh nomor antrian ini. Setiap layanan memiliki urutan panggilan
              masing-masing sesuai loketnya.
            </p>
          </div>
        </CardHeader>

        <CardContent className="flex flex-wrap items-center justify-center gap-4 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14 print:hidden">
          <Button
            variant="outline"
            size="lg"
            onClick={onPrint}
            className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-8 sm:text-xl"
          >
            <Printer className="h-6 w-6 sm:h-7 sm:w-7" />
            Cetak Antrian
          </Button>

          <Button
            size="lg"
            onClick={onLanjutRating}
            className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-8 sm:text-xl"
          >
            Selesai
            <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7" />
          </Button>
        </CardContent>
      </Card>
    </section>
  )
}
