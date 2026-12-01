import { z } from 'zod';

const time = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format jam tidak valid (HH:MM).');

export const jadwalSchema = z.object({
  hari: z.string().trim().min(1, 'Hari wajib dipilih.'),
  jamBuka: time,
  jamTutup: time,
});

export const createJenisLayananSchema = z.object({
  kodeGerai: z.string().trim().max(30, 'Kode gerai maksimal 30 karakter.'),
  jenisLayanan: z
    .string()
    .trim()
    .min(1, 'Nama jenis layanan wajib diisi.')
    .max(150, 'Nama jenis layanan maksimal 150 karakter.'),
  kuota: z
    .string()
    .trim()
    .min(1, 'Kuota wajib diisi.')
    .refine((value) => /^\d+$/.test(value) && Number(value) >= 1, {
      message: 'Kuota harus angka minimal 1.',
    })
    .transform((value) => Number(value)),
  jadwal: z.array(jadwalSchema).min(1, 'Minimal satu jadwal layanan.'),
});

export type CreateJenisLayananValues = z.infer<
  typeof createJenisLayananSchema
>;
export type CreateJenisLayananFormValues = z.input<
  typeof createJenisLayananSchema
>;
