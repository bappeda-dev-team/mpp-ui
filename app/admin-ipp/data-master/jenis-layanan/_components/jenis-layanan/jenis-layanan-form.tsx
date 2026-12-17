'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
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
  updateLayananSchema,
  type CreateLayananFormValues,
  type CreateLayananValues,
} from './jenis-layanan-schema';
import LayananTataCaraCKEditor from './jenis-layanan-tata-cara-ckeditor';
import { isRichTataCara } from '@/lib/rich-text';
import type { LayananByJenis } from '@/services/jenis-layanan.service';

const fieldErrorClass = 'text-[11px] font-normal text-red-700';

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
  persyaratan: '',
  standarPelayanan: {
    tataCara: '',
    completionUnit: 'menit',
    waktuPenyelesaian: '',
    biaya: '',
    produkLayanan: '',
    pengelolaanPengaduan: '',
  },
};

function getEditValues(item: LayananByJenis): CreateLayananFormValues {
  const { standarPelayanan, persyaratan } = item;
  const completion = splitCompletionDuration(
    standarPelayanan.waktuPenyelesaian,
  );
  return {
    layanan: item.layanan,
    deskripsi: item.deskripsi,
    persyaratan: [
      ...persyaratan.permohonanBaru,
      ...persyaratan.perpanjanganIzin,
    ]
      .map((value) => {
        if (isRichTataCara([value])) return value;

        return `<p>${value
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replace(/\r?\n/g, '<br>')}</p>`;
      })
      .join(''),
    standarPelayanan: {
      ...standarPelayanan,
      tataCara: standarPelayanan.tataCara[0]?.includes('<')
        ? standarPelayanan.tataCara[0]
        : standarPelayanan.tataCara.join('\n'),
      completionUnit: completion.unit,
      waktuPenyelesaian: completion.value,
    },
  };
}

export default function LayananForm({
  jenisId,
  item,
  returnHref,
}: {
  jenisId: string;
  item?: LayananByJenis;
  returnHref: string;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateLayananFormValues, unknown, CreateLayananValues>({
    resolver: zodResolver(item ? updateLayananSchema : createLayananSchema),
    defaultValues: item ? getEditValues(item) : defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const onSubmit = handleSubmit(async (values) => {
    setError('');

    const { persyaratan, standarPelayanan, ...rest } = values;
    const { completionUnit, waktuPenyelesaian, ...standardPelayananRest } =
      standarPelayanan;
    const completionDuration = waktuPenyelesaian
      ? `${waktuPenyelesaian} ${completionUnit}`
      : '';
    const savedEstimate = item?.estimasiDurasi;
    const payload = {
      jenisId,
      ...rest,
      persyaratan: { permohonanBaru: persyaratan, perpanjanganIzin: [] },
      estimasiDurasi:
        typeof savedEstimate === 'number'
          ? `${savedEstimate} Menit`
          : savedEstimate?.trim() || completionDuration,
      standarPelayanan: {
        ...standardPelayananRest,
        waktuPenyelesaian: completionDuration,
      },
    };
    const result = item
      ? await updateLayananAction(item.id, {
          ...payload,
          isAktif: item.isAktif,
        })
      : await createLayananAction(payload);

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
    router.replace(returnHref);
  });

  const sectionClass =
    'min-w-0 space-y-5 rounded-2xl border border-border bg-white p-5 sm:p-6';
  const sectionTitleClass =
    'border-b border-border pb-4 text-base font-semibold text-primary';

  return (
    <form onSubmit={onSubmit} className="flex min-h-0 flex-col" noValidate>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className={sectionClass}>
          <h2 className={sectionTitleClass}>Informasi layanan</h2>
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
        </section>

        <section className={sectionClass}>
          <h2 className={sectionTitleClass}>Persyaratan</h2>

          <Controller
            control={control}
            name="persyaratan"
            render={({ field }) => (
              <LayananTataCaraCKEditor
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
                label="Persyaratan"
                placeholder="Contoh: KTP dan Kartu Keluarga"
                compact
              />
            )}
          />
        </section>

        <section className={`${sectionClass} xl:col-span-2`}>
          <h2 className={sectionTitleClass}>Standar pelayanan</h2>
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

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
              <div className="space-y-1.5">
                <Label htmlFor="layanan-waktu">Waktu penyelesaian</Label>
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

            {item && (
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
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="layanan-pengaduan">Pengelolaan pengaduan</Label>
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
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 xl:col-span-2"
          >
            {error}
          </p>
        )}
      </div>

      <div className="sticky bottom-0 z-10 mt-5 flex flex-wrap justify-end gap-3 rounded-xl border border-border bg-white px-4 py-3 shadow-sm sm:px-6">
        <button
          type="button"
          onClick={() => router.push(returnHref)}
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
      </div>
    </form>
  );
}
