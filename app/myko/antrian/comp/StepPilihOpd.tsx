"use client"

import { CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import type { OPD } from "./types"

export default function StepPilihOpd({
  dataOpd,
  selectedOPD,
  onSelect,
}: {
  dataOpd: OPD[]
  selectedOPD: OPD | null
  onSelect: (opd: OPD) => void
}) {
  return (
    <section className="flex flex-1 flex-col gap-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {dataOpd.map((opd) => {
          const isSelected = selectedOPD?.id === opd.id
          return (
            <Card
              key={opd.id}
              onClick={() => onSelect(opd)}
              className={`group relative cursor-pointer overflow-hidden border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.995] ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <CardHeader className="flex flex-col items-start gap-4 p-6 sm:p-7 lg:p-8">
                <div className="flex w-full items-start justify-between gap-4">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold tracking-tight shadow-sm sm:h-20 sm:w-20 sm:text-2xl lg:h-24 lg:w-24 lg:text-3xl ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-slate-900 text-white"
                    }`}
                  >
                    {opd.kode}
                  </div>
                  {isSelected && <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />}
                </div>
                <div className="flex flex-col gap-2">
                  <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">{opd.nama}</CardTitle>
                  {opd.deskripsi && (
                    <CardDescription className="text-base leading-relaxed text-slate-600 sm:text-lg lg:text-xl">
                      {opd.deskripsi}
                    </CardDescription>
                  )}
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                  <span className="font-medium text-slate-700">Kode OPD</span>
                  <span className="font-semibold tracking-wide text-slate-900">{opd.kode}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
