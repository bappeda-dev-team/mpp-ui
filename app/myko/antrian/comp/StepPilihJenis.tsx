"use client"

import { CheckCircle2, Clock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import type { JenisLayanan, OPD } from "./types"

export default function StepPilihJenis({
  selectedOPD,
  jenisList,
  selectedJenis,
  onSelect,
}: {
  selectedOPD: OPD
  jenisList: JenisLayanan[]
  selectedJenis: JenisLayanan | null
  onSelect: (jenis: JenisLayanan) => void
}) {
  return (
    <section className="flex flex-1 flex-col gap-8">
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="p-6 sm:p-7 lg:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-col gap-3">
              <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                OPD Terpilih
              </CardDescription>
              <CardTitle className="text-3xl sm:text-4xl lg:text-5xl">{selectedOPD.nama}</CardTitle>
              <p className="text-lg text-slate-600 sm:text-xl">{selectedOPD.deskripsi}</p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-xl font-bold text-white shadow-sm sm:h-20 sm:w-20 sm:text-2xl lg:h-24 lg:w-24 lg:text-3xl">
              {selectedOPD.kode}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {jenisList.map((jenis) => {
          const isSelected = selectedJenis?.id === jenis.id
          return (
            <Card
              key={jenis.id}
              onClick={() => onSelect(jenis)}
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
                    {jenis.kode}
                  </div>
                  {isSelected && <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />}
                </div>
                <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">{jenis.nama}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                  <span className="font-medium text-slate-700">Kode Jenis</span>
                  <span className="font-semibold tracking-wide text-slate-900">{jenis.kode}</span>
                </div>
                {(jenis.jamBuka || jenis.jamTutup) && (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                    <Clock className="text-blue-900" />
                    <span className="font-semibold text-blue-900 text-sm">
                      {jenis.jamBuka || "-"} - {jenis.jamTutup || "-"} WIB
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {jenisList.length === 0 && (
        <Card className="border-dashed border-slate-300 bg-slate-50">
          <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14 lg:py-16">
            <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
              Tidak ada jenis layanan tersedia untuk OPD ini
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  )
}
