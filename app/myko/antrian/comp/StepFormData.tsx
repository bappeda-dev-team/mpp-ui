"use client"

import { BadgeCheck, CalendarDays, Mail, MapPin, Phone, UserRound } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Input } from "@/components/admin/ui/input"
import { Label } from "@/components/admin/ui/label"
import type { UserAccount } from "./types"
import { LayananFindall } from "./types/layanan";
import { DataDiri } from "./types/pengajuan"
import { IppFindall } from "./types/ipp"
import { JenisLayananFindall } from "./types/jenis-layanan"

function formatTanggal(value: string) {
  if (value === "") return "-"
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}

function ProfileItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
          {label}
        </span>
        <span className="text-base font-semibold wrap-break-words text-slate-900">
          {value}
        </span>
      </div>
    </div>
  )
}

export default function StepFormData({
  selectedOPD,
  selectedJenis,
  selectedLayanan,
  formData,
  account,
  onChange,
  onJenisKelaminChange,
}: {
  selectedOPD: IppFindall
  selectedJenis: JenisLayananFindall
  selectedLayanan: LayananFindall
  formData: DataDiri
  account?: UserAccount | null
  onChange: (field: keyof DataDiri, value: string) => void
  onJenisKelaminChange: (value: "L" | "P") => void
}) {
  const initials = account
    ? account.nama
      .split(" ")
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
    : ""

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8">
      <Card className="w-full max-w-4xl border-slate-200 bg-white shadow-lg">
        <CardHeader className="flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <div className="flex flex-col gap-4">
            <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
              {account ? "Data Pemohon Terverifikasi" : "Data Pemohon"}
            </CardDescription>
            <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {account ? "Data Diri Anda" : "Isi Data Diri Anda"}
            </CardTitle>
            <p className="text-lg text-slate-600 sm:text-xl">
              {account
                ? "Data diri diambil dari akun Anda. Periksa kembali sebelum melanjutkan."
                : "Silakan lengkapi data berikut untuk melanjutkan pengambilan nomor antrian"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 sm:px-8 sm:py-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                <img
                  src={selectedOPD.logoImg ?? null}
                  alt={selectedOPD.singkatan ?? null}
                  width={150}
                  height={150}
                  style={{ objectFit: "contain" }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-base font-medium uppercase tracking-wide text-slate-500 sm:text-lg">
                  Layanan Dipilih
                </span>
                <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                  {selectedOPD.singkatan} ·
                  <span className="text-green-400">{selectedJenis.jenisLayanan}</span> ·
                  <span className="text-blue-400">{selectedLayanan.layanan}</span> ·
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-8 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-12 lg:pb-14">
          {account ? (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-6 rounded-2xl border border-primary/15 bg-primary/5 px-6 py-6 sm:px-8 sm:py-7">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-xl font-semibold text-primary-foreground shadow-sm">
                    {initials}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        {account.nama}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Terverifikasi
                      </span>
                    </div>
                    <span className="text-base text-slate-600">
                      {account.email}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <ProfileItem icon={Phone} label="Nomor Telepon" value={account.noTelp} />
                  <ProfileItem icon={Mail} label="Email" value={account.email} />
                  <ProfileItem icon={MapPin} label="Alamat" value={account.alamat} />
                  <ProfileItem
                    icon={UserRound}
                    label="Jenis Kelamin"
                    value={account.jenisKelamin === "laki-laki" ? "Laki-laki" : "Perempuan"}
                  />
                  <ProfileItem
                    icon={CalendarDays}
                    label="Tempat, Tanggal Lahir"
                    value={`${account.tempatLahir}, ${formatTanggal(account.tanggalLahir)}`}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <Label htmlFor="nama" className="text-lg font-medium text-slate-900 sm:text-xl">
                  Nama Lengkap
                </Label>
                <Input
                  id="nama"
                  type="text"
                  value={formData.nama}
                  onChange={(e) => onChange("nama", e.target.value)}
                  placeholder="Masukkan nama lengkap sesuai identitas"
                  className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  autoComplete="name"
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="nik" className="text-lg font-medium text-slate-900 sm:text-xl">
                  NIK
                </Label>
                <Input
                  id="nik"
                  type="text"
                  inputMode="numeric"
                  minLength={16}
                  pattern="[0-9]{16,}"
                  value={formData.nik}
                  onChange={(e) => onChange("nik", e.target.value.replace(/\D/g, ""))}
                  placeholder="Masukkan NIK minimal 16 digit"
                  className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  autoComplete="off"
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="alamat" className="text-lg font-medium text-slate-900 sm:text-xl">
                  Alamat
                </Label>
                <Input
                  id="alamat"
                  type="text"
                  value={formData.alamat}
                  onChange={(e) => onChange("alamat", e.target.value)}
                  placeholder="Masukkan alamat lengkap"
                  className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  autoComplete="address-line1"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <Label htmlFor="tempat_lahir" className="text-lg font-medium text-slate-900 sm:text-xl">
                    Tempat Lahir
                  </Label>
                  <Input
                    id="tempat_lahir"
                    type="text"
                    value={formData.tempat_lahir}
                    onChange={(e) => onChange("tempat_lahir", e.target.value)}
                    placeholder="Contoh: Jakarta"
                    className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <Label htmlFor="tanggal_lahir" className="text-lg font-medium text-slate-900 sm:text-xl">
                    Tanggal Lahir
                  </Label>
                  <Input
                    id="tanggal_lahir"
                    type="date"
                    value={formData.tanggal_lahir}
                    onChange={(e) => onChange("tanggal_lahir", e.target.value)}
                    className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="email" className="text-lg font-medium text-slate-900 sm:text-xl">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => onChange("email", e.target.value)}
                  placeholder="Masukkan alamat email"
                  className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  autoComplete="email"
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="nomor_telepon" className="text-lg font-medium text-slate-900 sm:text-xl">
                  Nomor Telepon
                </Label>
                <Input
                  id="nomor_telepon"
                  type="tel"
                  value={formData.nomor_telepon}
                  onChange={(e) => onChange("nomor_telepon", e.target.value)}
                  placeholder="Masukkan nomor telepon"
                  className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                  autoComplete="tel"
                />
              </div>

              <div className="flex flex-col gap-4">
                <Label className="text-lg font-medium text-slate-900 sm:text-xl">Jenis Kelamin</Label>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-3 text-lg font-medium text-slate-900 sm:text-xl">
                    <input
                      type="checkbox"
                      checked={formData.jenis_kelamin === "L"}
                      onChange={() => onJenisKelaminChange("L")}
                      className="h-6 w-6 rounded border-slate-300 text-primary focus:ring-primary sm:h-7 sm:w-7"
                    />
                    Laki-laki
                  </label>
                  <label className="flex items-center gap-3 text-lg font-medium text-slate-900 sm:text-xl">
                    <input
                      type="checkbox"
                      checked={formData.jenis_kelamin === "P"}
                      onChange={() => onJenisKelaminChange("P")}
                      className="h-6 w-6 rounded border-slate-300 text-primary focus:ring-primary sm:h-7 sm:w-7"
                    />
                    Perempuan
                  </label>
                </div>
              </div>

              <p className="text-base text-slate-600 sm:text-lg">
                Pastikan data yang Anda isi sudah benar sebelum mendapatkan nomor antrian.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
