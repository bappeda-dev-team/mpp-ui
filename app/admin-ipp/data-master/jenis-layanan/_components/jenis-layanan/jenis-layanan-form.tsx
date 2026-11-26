'use client';

import { useState } from 'react';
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
import { createLayananAction } from '../../actions';
import {
  createLayananSchema,
  type CreateLayananFormValues,
  type CreateLayananValues,
} from './jenis-layanan-schema';
import LayananTataCaraCKEditor from './jenis-layanan-tata-cara-ckeditor';

const fieldErrorClass = 'text-[11px] font-normal text-red-700';
const listTextareaClass = 'min-h-24 bg-white px-3 py-2.5 leading-6';

const defaultValues: CreateLayananFormValues = {
  layanan: '',
  deskripsi: '',
  estimasiDurasi: '',
  persyaratan: { permohonanBaru: '', perpanjanganIzin: '' },
  standarPelayanan: {
    tataCara: '',
    waktuPenyelesaian: '',
    biaya: '',
    produkLayanan: '',
    pengelolaanPengaduan: '',
  },
};

export default function LayananForm({
  jenisId,
  open,
  onOpenChange,
  onSuccess,
}: {
  jenisId: string;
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
    formState: { errors, isSubmitting },
  } = useForm<CreateLayananFormValues, unknown, CreateLayananValues>({
    resolver: zodResolver(createLayananSchema),
    defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const onSubmit = handleSubmit(async (values) => {
    setError('');

    const result = await createLayananAction({ jenisId, ...values });

    if (!result.success) {
      setError(result.message);
      return;
    }

    toast.success('Layanan berhasil ditambahkan', {
      description: `${result.data.layanan} masuk ke daftar layanan.`,
    });
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-col" noValidate>
          <DialogHeader className="shrink-0 border-b border-border px-5 py-5">
            <DialogTitle>Tambah Layanan</DialogTitle>
            <DialogDescription>
              Lengkapi informasi, persyaratan, dan standar pelayanan.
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
                <Label htmlFor="layanan-estimasi">Estimasi durasi (menit)</Label>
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
              <h3 className="text-sm font-semibold">Persyaratan</h3>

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
              <h3 className="text-sm font-semibold">Standar pelayanan</h3>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-tatacara">
                  Tata cara{' '}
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="layanan-waktu">Waktu penyelesaian</Label>
                  <Input
                    id="layanan-waktu"
                    disabled={isSubmitting}
                    placeholder="Contoh: 5 hari kerja"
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
                  <Label htmlFor="layanan-biaya">Biaya</Label>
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
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="layanan-produk">Produk layanan</Label>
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
                <Label htmlFor="layanan-pengaduan">Pengelolaan pengaduan</Label>
                <Textarea
                  id="layanan-pengaduan"
                  disabled={isSubmitting}
                  className="min-h-20 bg-white px-3 py-2.5 leading-6"
                  placeholder="Mekanisme pengaduan"
                  aria-invalid={Boolean(
                    errors.standarPelayanan?.pengelolaanPengaduan,
                  )}
                  {...register('standarPelayanan.pengelolaanPengaduan')}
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
              {isSubmitting ? 'Menyimpan...' : 'Simpan Layanan'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
