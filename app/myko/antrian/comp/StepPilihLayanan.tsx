"use client"

import { CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Separator } from "@/components/admin/ui/separator"
import type { JenisLayanan, Layanan, OPD } from "./types"

export default function StepPilihLayanan({
  selectedOPD,
  selectedJenis,
  layananList,
  selectedLayanan,
  onSelect,
}: {
  selectedOPD: OPD
  selectedJenis: JenisLayanan
  layananList: Layanan[]
  selectedLayanan: Layanan | null
  onSelect: (layanan: Layanan) => void
}) {
  return (
    <section className="flex flex-1 flex-col gap-8">
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="p-6 sm:p-7 lg:p-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex flex-col gap-3">
                <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                  OPD Terpilih
                </CardDescription>
                <CardTitle className="text-2xl sm:text-3xl lg:text-4xl">{selectedOPD.nama}</CardTitle>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                {selectedOPD.kode}
              </div>
            </div>

            <Separator />

            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex flex-col gap-2">
                <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                  Jenis Layanan
                </CardDescription>
                <CardTitle className="text-2xl sm:text-3xl lg:text-4xl">{selectedJenis.nama}</CardTitle>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                {selectedJenis.kode}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {layananList.map((layanan) => {
          const isSelected = selectedLayanan?.id === layanan.id
          return (
            <Card
              key={layanan.id}
              onClick={() => onSelect(layanan)}
              className={`group cursor-pointer border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.995] ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <CardHeader className="flex flex-col gap-4 p-6 sm:p-7 lg:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold tracking-wide shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-slate-900 text-white"
                    }`}
                  >
                    {layanan.kode}
                  </div>
                  {isSelected && <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />}
                </div>
                <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">{layanan.nama}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                  <span className="font-medium text-slate-700">Kode Layanan</span>
                  <span className="font-semibold tracking-wide text-slate-900">{layanan.kode}</span>
                </div>
                {layanan.estimasiMenit !== undefined && (
                  <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                    <span className="font-medium text-blue-800">Estimasi Waktu</span>
                    <span className="font-semibold text-blue-900">± {layanan.estimasiMenit} Menit</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {layananList.length === 0 && (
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
