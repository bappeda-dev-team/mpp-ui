"use client"

import type { ReactNode } from "react"
import { AlertCircle, CalendarDays, CheckCircle2, ClipboardCheck, Clock3, FileText, Loader2, RotateCcw, ShieldCheck, Wallet } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/admin/ui/badge"
import { Button } from "@/components/admin/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Separator } from "@/components/admin/ui/separator"
import { Skeleton } from "@/components/admin/ui/skeleton"
import { useLayanan } from "@/hooks/pengunjung/use-layanan"
import type { Layanan } from "./types"
import { IppFindall } from "./types/ipp"
import { JenisLayananFindall } from "./types/jenis-layanan"
import { LayananFindall } from "./types/layanan"

const formatJam = (jam?: string) => (jam ? jam.slice(0, 5) : "-")

const daftar = (values?: string[]) =>
  Array.isArray(values) ? values.filter((value) => value.trim() !== "") : []

function EmptyText({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-500">
      {children}
    </p>
  )
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value?: string
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-100">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-slate-500 shadow-sm ring-1 ring-slate-100">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
          {label}
        </span>
        <span className="wrap-break-words text-sm font-semibold text-slate-800">
          {value?.trim() || "Belum tersedia"}
        </span>
      </div>
    </div>
  )
}

function DetailSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
      <h4 className="flex items-center gap-2 text-sm font-bold tracking-wide text-slate-800 uppercase">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-900 text-white">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h4>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

function TextList({ items, numbered = false }: { items: string[]; numbered?: boolean }) {
  if (items.length === 0) return <EmptyText>Belum tersedia</EmptyText>

  const Tag = numbered ? "ol" : "ul"

  return (
    <Tag className="flex list-none flex-col gap-2 p-0">
      {items.map((item, itemIndex) => (
        <li key={`${item}-${itemIndex}`} className="flex gap-2.5 text-sm leading-relaxed text-slate-600">
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${numbered ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}
          >
            {numbered ? itemIndex + 1 : "•"}
          </span>
          <span className="wrap-break-words">{item}</span>
        </li>
      ))}
    </Tag>
  )
}

export default function StepPilihLayanan({
  selectedOPD,
  selectedJenis,
  selectedLayanan,
  onSelect,
}: {
  selectedOPD: IppFindall
  selectedJenis: JenisLayananFindall
  layananList: Layanan[]
  selectedLayanan: LayananFindall | null
  onSelect: (layanan: LayananFindall) => void
}) {
  const { data: LayananList, loading, error, refetch } = useLayanan(selectedJenis.id)

  return (
    <section className="flex flex-1 flex-col gap-8">
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="p-6 sm:p-7 lg:p-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex flex-col gap-3">
                <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                  IPP Terpilih
                </CardDescription>
                <CardTitle className="text-2xl sm:text-3xl lg:text-4xl">{selectedOPD.singkatan}</CardTitle>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                <img
                  src={selectedOPD.logoImg ?? null}
                  alt={selectedOPD.singkatan ?? null}
                  width={150}
                  height={150}
                  style={{ objectFit: "contain" }}
                />
              </div>
            </div>
            <Separator />

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-col gap-2">
                <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                  Jenis Layanan :
                </CardDescription>
              </div>
              <CardTitle className="text-2xl text-green-400">{selectedJenis.jenisLayanan}</CardTitle>
            </div>
          </div>
        </CardHeader>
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
              <p className="text-base font-semibold text-slate-900">Memuat daftar layanan</p>
              <p className="text-sm text-slate-500">Mohon tunggu sebentar...</p>
            </div>
            <div className="mt-2 flex w-full max-w-3xl flex-col gap-3">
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
              <p className="text-base font-semibold text-slate-900">Gagal memuat daftar layanan</p>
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

      <div className={`grid grid-cols-1 gap-5 ${loading || error ? "hidden" : ""}`}>
        {LayananList.map((layanan, index) => {
          const isSelected = selectedLayanan?.id === layanan.id
          const persyaratan = layanan.persyaratan
          const jadwal = layanan.jadwal ?? []
          const standarPelayanan = layanan.standarPelayanan

          return (
            <Card
              key={layanan.id || index}
              className={`group relative border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.995] focus-within:ring-2 focus-within:ring-primary/40 ${isSelected
                ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/15"
                : "border-slate-200 bg-white hover:border-slate-300"
                }`}
            >
              <button
                type="button"
                aria-label={`Pilih layanan ${layanan.layanan || "tanpa nama"}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(layanan)}
                className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
              <CardHeader className="gap-5 border-b border-slate-100 p-5 sm:p-6 lg:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-900 text-sm font-bold text-white sm:h-11 sm:w-11">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-xl leading-snug text-slate-900 sm:text-2xl">
                          {layanan.layanan || "Layanan tanpa nama"}
                        </CardTitle>
                        {isSelected && (
                          <Badge
                            variant="outline"
                            className="gap-1 border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Terpilih
                          </Badge>
                        )}
                      </div>
                      {layanan.deskripsi?.trim() && (
                        <CardDescription className="text-sm leading-relaxed text-slate-600 sm:text-base">
                          {layanan.deskripsi}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                  {layanan.estimasiDurasi !== undefined && (
                    <div
                      className={`flex shrink-0 items-center gap-2 self-start rounded-xl px-3.5 py-2 text-sm font-semibold sm:text-base ${isSelected ? "bg-primary text-primary-foreground" : "bg-blue-50 text-blue-800"}`}
                    >
                      <Clock3 className="h-4 w-4" />
                      ± {layanan.estimasiDurasi} Menit
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <InfoTile icon={Wallet} label="Biaya" value={standarPelayanan?.biaya} />
                  <InfoTile
                    icon={Clock3}
                    label="Waktu Penyelesaian"
                    value={standarPelayanan?.waktuPenyelesaian}
                  />
                  <InfoTile
                    icon={FileText}
                    label="Produk Layanan"
                    value={standarPelayanan?.produkLayanan}
                  />
                  <InfoTile
                    icon={ClipboardCheck}
                    label="Jadwal Layanan"
                    value={jadwal.length > 0 ? `${jadwal.length} hari tersedia` : undefined}
                  />
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 p-5 sm:p-6 lg:p-7 xl:grid-cols-3">
                <DetailSection icon={FileText} title="Persyaratan">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
                    <div className="flex flex-col gap-2">
                      <p className="text-xs font-semibold text-slate-500">Permohonan Baru</p>
                      <TextList items={daftar(persyaratan?.permohonanBaru)} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="text-xs font-semibold text-slate-500">Perpanjangan Izin</p>
                      <TextList items={daftar(persyaratan?.perpanjanganIzin)} />
                    </div>
                  </div>
                </DetailSection>

                <DetailSection icon={CalendarDays} title="Jadwal">
                  {jadwal.length > 0 ? (
                    <ul className="flex flex-col gap-2">
                      {jadwal.map((item, itemIndex) => (
                        <li
                          key={`${item.hari}-${itemIndex}`}
                          className="flex flex-col gap-1 rounded-xl bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="text-sm font-semibold text-slate-700">{item.hari || "-"}</span>
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
                            <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                            {formatJam(item.jamBuka)} - {formatJam(item.jamTutup)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <EmptyText>Belum ada jadwal tersedia</EmptyText>
                  )}
                </DetailSection>

                <DetailSection icon={ShieldCheck} title="Standar Pelayanan">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <p className="text-xs font-semibold text-slate-500">Tata Cara</p>
                      <TextList items={daftar(standarPelayanan?.tataCara)} numbered />
                    </div>
                    <div className="flex flex-col gap-1 rounded-xl bg-slate-50 px-3.5 py-3 ring-1 ring-slate-100">
                      <p className="text-xs font-semibold text-slate-500">Pengelolaan Pengaduan</p>
                      <p className="wrap-break-words text-sm leading-relaxed text-slate-700">
                        {standarPelayanan?.pengelolaanPengaduan?.trim() || "Belum tersedia"}
                      </p>
                    </div>
                  </div>
                </DetailSection>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {!loading && !error && LayananList.length === 0 && (
        <Card className="border-dashed border-slate-300 bg-slate-50">
          <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14 lg:py-16">
            <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
              Tidak ada layanan tersedia untuk pilihan ini
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  )
}
