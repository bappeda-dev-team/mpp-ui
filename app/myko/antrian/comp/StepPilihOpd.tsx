"use client"

import { AlertCircle, CheckCircle2, Loader2, RotateCcw } from "lucide-react"
import { Button } from "@/components/admin/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Skeleton } from "@/components/admin/ui/skeleton"
import { useIpp } from "@/hooks/pengunjung/use-ipp"
import type { OPD } from "./types"
import type { IppFindall } from "./types/ipp"

export default function StepPilihOpd({
  dataOpd: _dataOpd,
  selectedOPD,
  onSelect,
}: {
  dataOpd: OPD[]
  selectedOPD: IppFindall | null
  onSelect: (opd: IppFindall) => void
}) {
  const { data: ippList, loading, error, refetch } = useIpp()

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
              <p className="text-base font-semibold text-slate-900">Memuat daftar IPP</p>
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
              <p className="text-base font-semibold text-slate-900">Gagal memuat daftar IPP</p>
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
        <div
          className={`grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${loading || error ? "hidden" : ""}`}
        >
          {ippList.map((opd) => {
            const isSelected = selectedOPD?.id === opd.id
            return (
              <Card
                key={opd.id}
                onClick={() => onSelect(opd)}
                className={`group relative cursor-pointer overflow-hidden border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.995] ${isSelected
                  ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                  : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
              >
                <CardHeader className="flex flex-col items-start gap-4 p-6 sm:p-7 lg:p-8">
                  <div className="flex w-full items-start justify-between gap-4">
                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold tracking-tight shadow-sm sm:h-20 sm:w-20 sm:text-2xl lg:h-24 lg:w-24 lg:text-3xl ${isSelected ? "bg-primary text-primary-foreground" : "bg-slate-900 text-white"}`}>
                      <img
                        src={opd.logoImg ?? null}
                        alt={opd.singkatan ?? null}
                        width={150}
                        height={150}
                        style={{ objectFit: "contain" }}
                      />
                    </div>
                    {isSelected && <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />}
                  </div>
                  <div className="flex flex-col gap-2">
                    <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">{opd.singkatan || "singkatan unknown"}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                    <span className="font-medium text-slate-700">Gerai</span>
                    <span className="font-semibold tracking-wide text-slate-900">{opd.kodeGerai || "unknown"}</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}
