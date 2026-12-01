'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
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
import {
  createJenisLayananAction,
  updateJenisLayananAction,
} from '../../actions';
import {
  createJenisLayananSchema,
  type CreateJenisLayananFormValues,
  type CreateJenisLayananValues,
} from './master-jenis-layanan-schema';
import type { JenisLayananByIpp } from '@/services/jenis-layanan.service';

const fieldErrorClass = 'text-[11px] font-normal text-red-700';
const selectClass =
  'h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50 aria-invalid:border-red-300';

const HARI = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

const defaultValues: CreateJenisLayananFormValues = {
  kodeGerai: '',
  jenisLayanan: '',
  kuota: '',
  jadwal: [{ hari: '', jamBuka: '', jamTutup: '' }],
};

export default function JenisLayananForm({
  kodeIpp,
  item,
  open,
  onOpenChange,
  onSuccess,
}: {
  kodeIpp: string;
  item?: JenisLayananByIpp;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateJenisLayananFormValues, unknown, CreateJenisLayananValues>(
    {
      resolver: zodResolver(createJenisLayananSchema),
      defaultValues,
      mode: 'onSubmit',
      reValidateMode: 'onChange',
    },
  );
  useEffect(() => {
    if (open) {
      reset(
        item
          ? {
              kodeGerai: item.kodeGerai,
              jenisLayanan: item.jenisLayanan,
              kuota: String(item.kuota),
              jadwal: item.jadwal.map((schedule) => ({
                hari: schedule.hari,
                jamBuka: schedule.jamBuka,
                jamTutup: schedule.jamTutup,
              })),
            }
          : defaultValues,
      );
    }
  }, [item, open, reset]);
  const { fields, append, remove } = useFieldArray({ control, name: 'jadwal' });

  const onSubmit = handleSubmit(async (values) => {
    setError('');

    const result = item
      ? await updateJenisLayananAction(item.id, {
          kodeIpp,
          kodeGerai: values.kodeGerai,
          jenisLayanan: values.jenisLayanan,
          kuota: values.kuota,
          jadwal: values.jadwal,
        })
      : await createJenisLayananAction({
          kodeIpp,
          jenisLayanan: values.jenisLayanan,
          kuota: values.kuota,
          jadwal: values.jadwal,
        });

    if (!result.success) {
      setError(result.message);
      return;
    }

    toast.success(item ? 'Jenis layanan berhasil diubah' : 'Jenis layanan berhasil ditambahkan', {
      description: `${result.data.jenisLayanan} tersimpan untuk ${result.data.namaIpp}.`,
    });
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-col" noValidate>
          <DialogHeader className="shrink-0 border-b border-border px-5 py-5">
             <DialogTitle>{item ? 'Ubah Jenis Layanan' : 'Tambah Jenis Layanan'}</DialogTitle>
            <DialogDescription>
               {item
                 ? 'Ubah kode gerai, nama, kuota, dan jadwal layanan.'
                 : 'Isi nama, kuota, dan jadwal layanan untuk IPP Anda.'}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {item && (
              <div className="space-y-1.5">
                <Label htmlFor="jenis-layanan-kode-gerai">Kode gerai</Label>
                <Input
                  id="jenis-layanan-kode-gerai"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.kodeGerai)}
                  {...register('kodeGerai')}
                />
                {errors.kodeGerai && (
                  <p role="alert" className={fieldErrorClass}>
                    {errors.kodeGerai.message}
                  </p>
                )}
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="jenis-layanan-name">Nama jenis layanan</Label>
              <Input
                id="jenis-layanan-name"
                disabled={isSubmitting}
                placeholder="Contoh: Layanan Pencatatan Sipil"
                aria-invalid={Boolean(errors.jenisLayanan)}
                {...register('jenisLayanan')}
              />
              {errors.jenisLayanan && (
                <p role="alert" className={fieldErrorClass}>
                  {errors.jenisLayanan.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jenis-layanan-kuota">Kuota</Label>
              <Input
                id="jenis-layanan-kuota"
                type="number"
                min={1}
                step={1}
                disabled={isSubmitting}
                placeholder="Contoh: 3"
                aria-invalid={Boolean(errors.kuota)}
                {...register('kuota')}
              />
              {errors.kuota && (
                <p role="alert" className={fieldErrorClass}>
                  {errors.kuota.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Jadwal</Label>
                <button
                  type="button"
                  onClick={() =>
                    append({ hari: '', jamBuka: '', jamTutup: '' })
                  }
                  disabled={isSubmitting}
                  className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold text-primary hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={13} aria-hidden="true" /> Tambah jadwal
                </button>
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-[1fr_auto_auto_auto] items-start gap-2"
                >
                  <div className="space-y-1.5">
                    <select
                      aria-label={`Hari jadwal ${index + 1}`}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.jadwal?.[index]?.hari)}
                      className={selectClass}
                      {...register(`jadwal.${index}.hari`)}
                    >
                      <option value="">Pilih hari</option>
                      {HARI.map((hari) => (
                        <option key={hari} value={hari}>
                          {hari}
                        </option>
                      ))}
                    </select>
                    {errors.jadwal?.[index]?.hari && (
                      <p role="alert" className={fieldErrorClass}>
                        {errors.jadwal[index]?.hari?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Input
                      type="time"
                      aria-label={`Jam buka jadwal ${index + 1}`}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.jadwal?.[index]?.jamBuka)}
                      {...register(`jadwal.${index}.jamBuka`)}
                    />
                    {errors.jadwal?.[index]?.jamBuka && (
                      <p role="alert" className={fieldErrorClass}>
                        {errors.jadwal[index]?.jamBuka?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Input
                      type="time"
                      aria-label={`Jam tutup jadwal ${index + 1}`}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.jadwal?.[index]?.jamTutup)}
                      {...register(`jadwal.${index}.jamTutup`)}
                    />
                    {errors.jadwal?.[index]?.jamTutup && (
                      <p role="alert" className={fieldErrorClass}>
                        {errors.jadwal[index]?.jamTutup?.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => remove(index)}
                    disabled={isSubmitting || fields.length === 1}
                    aria-label={`Hapus jadwal ${index + 1}`}
                    className="interactive mt-0.5 inline-flex size-10 items-center justify-center rounded-md border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}

              {errors.jadwal?.root?.message && (
                <p role="alert" className={fieldErrorClass}>
                  {errors.jadwal.root.message}
                </p>
              )}
            </div>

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
               {isSubmitting ? 'Menyimpan...' : item ? 'Simpan Perubahan' : 'Simpan Jenis Layanan'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
