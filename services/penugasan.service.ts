import { z } from 'zod';
import { requestShiftApi } from './shift-api.service';

const shiftEmployeeSchema = z.object({
  id: z.string(),
  pegawaiId: z.string(),
  nama: z.string(),
  loketId: z.string().nullish(),
  nomorLoket: z.string().nullish(),
});

const shiftSchema = z.object({
  id: z.string(),
  hari: z.string(),
  nama: z.string(),
  aktif: z.boolean(),
  jamMulai: z.string(),
  jamSelesai: z.string(),
  pegawai: z
    .array(shiftEmployeeSchema)
    .nullish()
    .transform((value) => value ?? []),
});

export type PenugasanShift = z.infer<typeof shiftSchema>;

export type CreateShiftInput = {
  shiftDayId: string;
  nama: string;
  jamMulai: string;
  jamSelesai: string;
};

export type CreatePenugasanInput = {
  pegawaiId: string;
  loketId: string;
  shiftId: string;
  shiftDayId: string;
};

export function getPenugasanShifts() {
  return requestShiftApi(
    'shift',
    z.array(shiftSchema),
    'Gagal memuat daftar shift.',
  );
}

export function createShift(input: CreateShiftInput) {
  return requestShiftApi(
    'shift',
    z.object({
      namaShift: z.string(),
      jamMulai: z.string(),
      jamSelesai: z.string(),
    }),
    'Gagal menambah shift.',
    {
      searchParams: new URLSearchParams({ shift_hari_id: input.shiftDayId }),
      body: {
        nama: input.nama,
        jam_mulai: input.jamMulai,
        jam_selesai: input.jamSelesai,
      },
    },
  );
}

export function createPenugasan(input: CreatePenugasanInput) {
  return requestShiftApi(
    'penugasan',
    z.object({ id: z.string() }),
    'Gagal menambah penugasan.',
    {
      body: {
        pegawai_id: input.pegawaiId,
        loket_id: input.loketId,
        shift_id: input.shiftId,
        shift_hari_id: input.shiftDayId,
      },
    },
  );
}
