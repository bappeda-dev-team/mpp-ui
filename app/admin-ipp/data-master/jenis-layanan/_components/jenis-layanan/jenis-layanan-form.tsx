'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/admin/ui/dialog';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import { Textarea } from '@/components/admin/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/admin/ui/select';
import { createLayananAction, updateLayananAction } from '../../actions';
import {
  createLayananSchema,
  type CreateLayananFormValues,
  type CreateLayananValues,
} from './jenis-layanan-schema';
import LayananTataCaraCKEditor from './jenis-layanan-tata-cara-ckeditor';
import type { LayananByJenis } from '@/services/jenis-layanan.service';

const fieldErrorClass = 'text-[11px] font-normal text-red-700';
const listTextareaClass = 'min-h-24 bg-white px-3 py-2.5 leading-6';

function splitCompletionDuration(value: string) {
  const match = value.trim().match(/^(.*?)\s*(menit|jam|hari)$/i);
  if (!match) return { value, unit: 'menit' as const };
  return {
    value: match[1].trim(),
    unit: match[2].toLowerCase() as 'menit' | 'jam' | 'hari',
  };
}

const defaultValues: CreateLayananFormValues = {
  layanan: '',
  deskripsi: '',
  estimasiDurasi: '',
  persyaratan: { permohonanBaru: '', perpanjanganIzin: '' },
  standarPelayanan: {
    tataCara: '',
    completionUnit: 'menit',
    waktuPenyelesaian: '',
    biaya: '',
    produkLayanan: '',
    pengelolaanPengaduan: '',
  },
};

export default function LayananForm({
  jenisId,
  item,
  open,
  onOpenChange,
  onSuccess,
}: {
  jenisId: string;
  item?: LayananByJenis;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateLayananFormValues, unknown, CreateLayananValues>({
    resolver: zodResolver(createLayananSchema),
    defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;
    const completionDuration = item
      ? splitCompletionDuration(item.standarPelayanan.waktuPenyelesaian)
      : null;
    reset(
      item
        ? {
            layanan: item.layanan,
            deskripsi: item.deskripsi,
            estimasiDurasi: String(item.estimasiDurasi),
            persyaratan: {
              permohonanBaru: item.persyaratan.permohonanBaru.join('\n'),
              perpanjanganIzin: item.persyaratan.perpanjanganIzin.join('\n'),
            },
            standarPelayanan: {
              tataCara: item.standarPelayanan.tataCara[0]?.includes('<')
                ? item.standarPelayanan.tataCara[0]
                : item.standarPelayanan.tataCara.join('\n'),
              completionUnit: completionDuration?.unit ?? 'menit',
              waktuPenyelesaian: completionDuration?.value ?? '',
              biaya: item.standarPelayanan.biaya,
              produkLayanan: item.standarPelayanan.produkLayanan,
              pengelolaanPengaduan: item.standarPelayanan.pengelolaanPengaduan,
            },
          }
        : defaultValues,
    );
  }, [item, open, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setError('');

    const { estimasiDurasi, standarPelayanan, ...rest } = values;
    const { completionUnit, waktuPenyelesaian, ...standardPelayananRest } =
      standarPelayanan;
    const result = item
      ? await updateLayananAction(item.id, {
          jenisId,
          ...rest,
          estimasiDurasi,
          standarPelayanan: {
            ...standardPelayananRest,
            waktuPenyelesaian: `${waktuPenyelesaian} ${completionUnit}`,
          },
        })
      : await createLayananAction({
          jenisId,
          ...rest,
          estimasiDurasi,
          standarPelayanan: {
            ...standardPelayananRest,
            waktuPenyelesaian: `${waktuPenyelesaian} ${completionUnit}`,
          },
        });

    if (!result.success) {
      setError(result.message);
      return;
    }

    toast.success(
      item ? 'Layanan berhasil diubah' : 'Layanan berhasil ditambahkan',
      {
        description: `${result.data.layanan} masuk ke daftar layanan.`,
      },
    );
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-col" noValidate>
          <DialogHeader className="shrink-0 border-b border-border px-5 py-5">
            <DialogTitle>
              {item ? 'Ubah Layanan' : 'Tambah Layanan'}
            </DialogTitle>
            <DialogDescription>
              {item
                ? 'Perbarui informasi, persyaratan, dan standar pelayanan.'
                : 'Lengkapi informasi, persyaratan, dan standar pelayanan.'}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
            <section className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="layanan-name">Nama layanan</Label>
                <Input
                  id="layanan-name"
                  disabled={isSubmitting}
                  placeholder="Contoh: Penerbitan Akta Kelahiran"
                  aria-invalid={Boolean(errors.layanan)}
                  {...register('layanan')}
                />
                {errors.layanan && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.layanan.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-deskripsi">Deskripsi</Label>
                <Textarea
                  id="layanan-deskripsi"
                  disabled={isSubmitting}
                  className="min-h-20 bg-white px-3 py-2.5 leading-6"
                  placeholder="Deskripsi singkat layanan"
                  aria-invalid={Boolean(errors.deskripsi)}
                  {...register('deskripsi')}
                />
                {errors.deskripsi && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.deskripsi.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-estimasi">
                  Estimasi durasi (hari)
                </Label>
                <Input
                  id="layanan-estimasi"
                  type="number"
                  min={1}
                  step={1}
                  disabled={isSubmitting}
                  placeholder="Contoh: 2"
                  aria-invalid={Boolean(errors.estimasiDurasi)}
                  {...register('estimasiDurasi')}
                />
                {errors.estimasiDurasi && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.estimasiDurasi.message}
                  </p>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">1. Persyaratan</h3>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-permohonan">
                  Permohonan baru{' '}
                  <span className="font-normal text-muted-foreground">
                    (satu per baris)
                  </span>
                </Label>
                <Textarea
                  id="layanan-permohonan"
                  disabled={isSubmitting}
                  className={listTextareaClass}
                  placeholder={'KTP\nNomor Surat Tanda Registrasi (STR)'}
                  {...register('persyaratan.permohonanBaru')}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-perpanjangan">
                  Perpanjangan izin{' '}
                  <span className="font-normal text-muted-foreground">
                    (satu per baris)
                  </span>
                </Label>
                <Textarea
                  id="layanan-perpanjangan"
                  disabled={isSubmitting}
                  className={listTextareaClass}
                  placeholder={'KTP\nNomor Surat Tanda Registrasi (STR)'}
                  {...register('persyaratan.perpanjanganIzin')}
                />
              </div>
            </section>

            <section className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="layanan-tatacara">
                  2. Tata cara{' '}
                  <span className="font-normal text-muted-foreground">
                    (tulis langkah-langkahnya)
                  </span>
                </Label>
                <Controller
                  control={control}
                  name="standarPelayanan.tataCara"
                  render={({ field }) => (
                    <LayananTataCaraCKEditor
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isSubmitting}
                      invalid={Boolean(errors.standarPelayanan?.tataCara)}
                    />
                  )}
                />
                {errors.standarPelayanan?.tataCara && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.standarPelayanan.tataCara.message}
                  </p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <div className="space-y-1.5">
                  <Label htmlFor="layanan-waktu">3. Waktu penyelesaian</Label>
                  <Input
                    id="layanan-waktu"
                    type="number"
                    min={1}
                    step={1}
                    disabled={isSubmitting}
                    placeholder="Contoh: 5"
                    aria-invalid={Boolean(
                      errors.standarPelayanan?.waktuPenyelesaian,
                    )}
                    {...register('standarPelayanan.waktuPenyelesaian')}
                  />
                  {errors.standarPelayanan?.waktuPenyelesaian && (
                    <p role="alert" className={fieldErrorClass}>
                      {errors.standarPelayanan.waktuPenyelesaian.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="layanan-satuan">Satuan</Label>
                  <Controller
                    name="standarPelayanan.completionUnit"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(value) =>
                          field.onChange(value ?? 'menit')
                        }
                        disabled={isSubmitting}
                      >
                        <SelectTrigger
                          id="layanan-satuan"
                          className="h-10 w-full bg-white"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="menit">Menit</SelectItem>
                          <SelectItem value="jam">Jam</SelectItem>
                          <SelectItem value="hari">Hari</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-biaya">4. Biaya</Label>
                <Input
                  id="layanan-biaya"
                  disabled={isSubmitting}
                  placeholder="Contoh: Gratis"
                  aria-invalid={Boolean(errors.standarPelayanan?.biaya)}
                  {...register('standarPelayanan.biaya')}
                />
                {errors.standarPelayanan?.biaya && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.standarPelayanan.biaya.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-produk">5. Produk layanan</Label>
                <Input
                  id="layanan-produk"
                  disabled={isSubmitting}
                  placeholder="Contoh: Akta Kelahiran"
                  aria-invalid={Boolean(errors.standarPelayanan?.produkLayanan)}
                  {...register('standarPelayanan.produkLayanan')}
                />
                {errors.standarPelayanan?.produkLayanan && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.standarPelayanan.produkLayanan.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-pengaduan">
                  6. Pengelolaan pengaduan
                </Label>
                <Controller
                  control={control}
                  name="standarPelayanan.pengelolaanPengaduan"
                  render={({ field }) => (
                    <LayananTataCaraCKEditor
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isSubmitting}
                      invalid={Boolean(
                        errors.standarPelayanan?.pengelolaanPengaduan,
                      )}
                    />
                  )}
                />
                {errors.standarPelayanan?.pengelolaanPengaduan && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.standarPelayanan.pengelolaanPengaduan.message}
                  </p>
                )}
              </div>
            </section>

            {error !== '' && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[12px] font-normal text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="shrink-0 px-5 py-4">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? 'Menyimpan...'
                : item
                  ? 'Simpan Perubahan'
                  : 'Simpan Layanan'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
