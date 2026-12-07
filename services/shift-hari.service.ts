import { z } from 'zod';
import type { ShiftDayName } from '@/types/shift-hari.type';
import { requestShiftApi } from './shift-api.service';

const shiftDaySchema = z.object({ id: z.string(), hari: z.string() });

export type ShiftDay = z.infer<typeof shiftDaySchema>;

export function getShiftDays() {
  return requestShiftApi(
    'shift-hari',
    z.array(shiftDaySchema),
    'Gagal memuat daftar hari.',
  );
}

export function createShiftDay(hari: ShiftDayName) {
  return requestShiftApi('shift-hari', shiftDaySchema, 'Gagal menambah hari.', {
    body: { hari },
  });
}
