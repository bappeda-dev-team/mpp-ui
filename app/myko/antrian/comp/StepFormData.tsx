'use client';

import Image from 'next/image';
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/admin/ui/card';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import type { UserAccount } from './types';
import { LayananFindall } from './types/layanan';
import { DataDiri } from './types/pengajuan';
import { IppFindall } from './types/ipp';
import { JenisLayananFindall } from './types/jenis-layanan';

const fieldLabelClass = 'text-sm font-semibold leading-5 text-slate-900';
const fieldInputClass = 'h-12 text-base leading-6 md:text-base';

function formatTanggal(value: string) {
  if (value === '') return '-';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function ProfileItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium leading-5 text-slate-600">
          {label}
        </span>
        <span className="text-base font-semibold leading-6 wrap-anywhere text-slate-900">
          {value}
        </span>
      </div>
    </div>
  );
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
  selectedOPD: IppFindall;
  selectedJenis: JenisLayananFindall;
  selectedLayanan: LayananFindall;
  formData: DataDiri;
  account?: UserAccount | null;
  onChange: (field: keyof DataDiri, value: string) => void;
  onJenisKelaminChange: (value: 'L' | 'P') => void;
}) {
  const initials = account
    ? account.nama
        .split(' ')
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    : '';

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8">
      <Card className="w-full max-w-4xl border-slate-200 bg-white shadow-lg">
        <CardHeader className="flex flex-col gap-4 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col gap-1">
            <CardDescription className="text-sm font-medium leading-5 text-slate-600">
              {account ? 'Data Pemohon Terverifikasi' : 'Data Pemohon'}
            </CardDescription>
            <CardTitle className="text-xl font-semibold leading-snug sm:text-2xl">
              {account ? 'Data Diri Anda' : 'Isi Data Diri Anda'}
            </CardTitle>
            <p className="text-sm leading-6 text-slate-600 sm:text-base">
              {account
                ? 'Data diri diambil dari akun Anda. Periksa kembali sebelum melanjutkan.'
                : 'Silakan lengkapi data berikut untuk melanjutkan pengambilan nomor antrian'}
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
            <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-white text-primary">
              {selectedOPD.logoImg ? (
                <Image
                  src={selectedOPD.logoImg}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="size-10 object-contain"
                />
              ) : (
                <Building2 className="size-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-5 text-slate-600">
                Layanan dipilih
              </p>
              <p className="mt-0.5 wrap-anywhere text-base font-semibold leading-6 text-slate-900">
                {selectedLayanan.layanan}
              </p>
              <p className="wrap-anywhere text-sm leading-5 text-slate-600">
                {selectedOPD.singkatan} · {selectedJenis.jenisLayanan}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-5 px-5 pb-6 sm:px-7 sm:pb-7">
          {account ? (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-5 rounded-2xl border border-primary/15 bg-primary/5 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-xl font-semibold text-primary-foreground shadow-sm">
                    {initials}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="wrap-anywhere text-lg font-semibold leading-snug text-slate-900">
                        {account.nama}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Terverifikasi
                      </span>
                    </div>
                    <span className="wrap-anywhere text-sm leading-5 text-slate-600">
                      {account.email}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <ProfileItem
                    icon={Phone}
                    label="Nomor Telepon"
                    value={account.noTelp}
                  />
                  <ProfileItem
                    icon={Mail}
                    label="Email"
                    value={account.email}
                  />
                  <ProfileItem
                    icon={MapPin}
                    label="Alamat"
                    value={account.alamat}
                  />
                  <ProfileItem
                    icon={UserRound}
                    label="Jenis Kelamin"
                    value={
                      account.jenisKelamin === 'laki-laki'
                        ? 'Laki-laki'
                        : 'Perempuan'
                    }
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
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="nama" className={fieldLabelClass}>
                  Nama Lengkap
                </Label>
                <Input
                  id="nama"
                  type="text"
                  value={formData.nama}
                  onChange={(e) => onChange('nama', e.target.value)}
                  placeholder="Masukkan nama lengkap sesuai identitas"
                  className={fieldInputClass}
                  autoComplete="name"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="nik" className={fieldLabelClass}>
                  NIK
                </Label>
                <Input
                  id="nik"
                  type="text"
                  inputMode="numeric"
                  minLength={16}
                  pattern="[0-9]{16,}"
                  value={formData.nik}
                  onChange={(e) =>
                    onChange('nik', e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="Masukkan NIK minimal 16 digit"
                  className={fieldInputClass}
                  autoComplete="off"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="alamat" className={fieldLabelClass}>
                  Alamat
                </Label>
                <Input
                  id="alamat"
                  type="text"
                  value={formData.alamat}
                  onChange={(e) => onChange('alamat', e.target.value)}
                  placeholder="Masukkan alamat lengkap"
                  className={fieldInputClass}
                  autoComplete="address-line1"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="tempat_lahir" className={fieldLabelClass}>
                    Tempat Lahir
                  </Label>
                  <Input
                    id="tempat_lahir"
                    type="text"
                    value={formData.tempat_lahir}
                    onChange={(e) => onChange('tempat_lahir', e.target.value)}
                    placeholder="Contoh: Jakarta"
                    className={fieldInputClass}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="tanggal_lahir" className={fieldLabelClass}>
                    Tanggal Lahir
                  </Label>
                  <Input
                    id="tanggal_lahir"
                    type="date"
                    value={formData.tanggal_lahir}
                    onChange={(e) => onChange('tanggal_lahir', e.target.value)}
                    className={fieldInputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="email" className={fieldLabelClass}>
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => onChange('email', e.target.value)}
                  placeholder="Masukkan alamat email"
                  className={fieldInputClass}
                  autoComplete="email"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="nomor_telepon" className={fieldLabelClass}>
                  Nomor Telepon
                </Label>
                <Input
                  id="nomor_telepon"
                  type="tel"
                  value={formData.nomor_telepon}
                  onChange={(e) => onChange('nomor_telepon', e.target.value)}
                  placeholder="Masukkan nomor telepon"
                  className={fieldInputClass}
                  autoComplete="tel"
                />
              </div>

              <div className="flex flex-col gap-4">
                <Label className={fieldLabelClass}>Jenis Kelamin</Label>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-base leading-6 text-slate-900">
                    <input
                      type="checkbox"
                      checked={formData.jenis_kelamin === 'L'}
                      onChange={() => onJenisKelaminChange('L')}
                      className="size-5 rounded border-slate-300 text-primary focus:ring-primary"
                    />
                    Laki-laki
                  </label>
                  <label className="flex items-center gap-2 text-base leading-6 text-slate-900">
                    <input
                      type="checkbox"
                      checked={formData.jenis_kelamin === 'P'}
                      onChange={() => onJenisKelaminChange('P')}
                      className="size-5 rounded border-slate-300 text-primary focus:ring-primary"
                    />
                    Perempuan
                  </label>
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-600">
                Pastikan data yang Anda isi sudah benar sebelum mendapatkan
                nomor antrian.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
