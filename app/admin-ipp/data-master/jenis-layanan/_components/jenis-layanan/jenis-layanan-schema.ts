import { z } from 'zod';
import { htmlToTataCara } from '@/lib/rich-text';

const lines = z.string().transform((value) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter((item) => item.length > 0),
);

export const createLayananSchema = z.object({
  layanan: z
    .string()
    .trim()
    .min(1, 'Nama layanan wajib diisi.')
    .max(150, 'Nama layanan maksimal 150 karakter.'),
  deskripsi: z.string().trim().min(1, 'Deskripsi wajib diisi.'),
  estimasiDurasi: z
    .string()
    .trim()
    .min(1, 'Estimasi durasi wajib diisi.')
    .refine((value) => /^\d+$/.test(value) && Number(value) >= 1, {
      message: 'Estimasi durasi minimal 1 menit.',
    })
    .transform((value) => Number(value)),
  persyaratan: z.object({
    permohonanBaru: lines,
    perpanjanganIzin: lines,
  }),
  standarPelayanan: z.object({
    tataCara: z
      .string()
      .transform(htmlToTataCara)
      .refine((value) => value.length >= 1, {
        message: 'Minimal satu tata cara layanan.',
      }),
    completionUnit: z.enum(['menit', 'jam', 'hari']),
    waktuPenyelesaian: z
      .string()
      .trim()
      .min(1, 'Waktu penyelesaian wajib diisi.'),
    biaya: z.string().trim().min(1, 'Biaya wajib diisi.'),
    produkLayanan: z.string().trim().min(1, 'Produk layanan wajib diisi.'),
    pengelolaanPengaduan: z
      .string()
      .trim()
      .min(1, 'Pengelolaan pengaduan wajib diisi.'),
  }),
});

export type CreateLayananFormValues = z.input<typeof createLayananSchema>;
export type CreateLayananValues = z.output<typeof createLayananSchema>;
