import { z } from 'zod';
import { htmlToTataCara } from '@/lib/rich-text';

export const createLayananSchema = z.object({
  layanan: z
    .string()
    .trim()
    .min(1, 'Nama layanan wajib diisi.')
    .max(150, 'Nama layanan maksimal 150 karakter.'),
  deskripsi: z.string().trim().min(1, 'Deskripsi wajib diisi.'),
  persyaratan: z.string().transform(htmlToTataCara),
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
    produkLayanan: z.string().trim(),
    pengelolaanPengaduan: z
      .string()
      .trim()
      .min(1, 'Pengelolaan pengaduan wajib diisi.'),
  }),
});

export const updateLayananSchema = createLayananSchema.extend({
  standarPelayanan: createLayananSchema.shape.standarPelayanan.extend({
    tataCara: z.string().transform(htmlToTataCara),
    waktuPenyelesaian: z.string().trim(),
    biaya: z.string().trim(),
    pengelolaanPengaduan: z.string().trim(),
  }),
});

export type CreateLayananFormValues = z.input<typeof createLayananSchema>;
export type CreateLayananValues = z.output<typeof createLayananSchema>;
