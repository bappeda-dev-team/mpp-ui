"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/admin/ui/alert-dialog"
import type { DataAntrian, PilihanLayanan } from "./types"

export default function ConfirmAntrianDialog({
  open,
  onOpenChange,
  pilihan,
  formData,
  onCancel,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  pilihan: PilihanLayanan[]
  formData: DataAntrian
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl sm:text-2xl">Apakah data yang Anda isi sudah benar?</AlertDialogTitle>
          <AlertDialogDescription className="text-base sm:text-lg">
            Periksa kembali daftar layanan dalam kunjungan dan isian formulir Anda. Jika sudah benar, nomor antrian
            untuk setiap layanan akan diterbitkan.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {pilihan.length > 0 && (
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm sm:text-base">
            <span className="font-medium text-slate-900">
              {pilihan.length} layanan dalam kunjungan ini
            </span>
            <ol className="flex flex-col gap-2">
              {pilihan.map((item, index) => (
                <li key={item.id} className="flex items-start gap-2 text-slate-700">
                  <span className="tabular grid h-5 w-5 shrink-0 place-items-center rounded bg-white text-[11px] font-semibold text-slate-600 shadow-sm">
                    {index + 1}
                  </span>
                  <span>
                    {item.opd.singkatan} • {item.jenisLayanan.jenisLayanan} • {item.layanan.layanan}
                  </span>
                </li>
              ))}
            </ol>
            <span className="text-slate-700">
              {formData.nama} • {formData.jenis_kelamin === "laki-laki" ? "Laki-laki" : "Perempuan"} •{" "}
              {formData.nomor_telepon}
            </span>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
            onClick={onCancel}
          >
            Perbaiki Data
          </AlertDialogCancel>
          <AlertDialogAction
            className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
            onClick={onConfirm}
          >
            Sudah Benar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
