'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import { workspaceAccessStatus } from '@/lib/workspace-access';
import { getLokets } from '@/services/loket.service';
import { getOperators } from '@/services/pegawai.service';
import { createPenugasan, createShift } from '@/services/penugasan.service';
import { createShiftDay } from '@/services/shift-hari.service';
import { SHIFT_DAY_NAMES } from '@/types/shift-hari.type';

const penugasanSchema = z.object({
  pegawaiId: z.string().trim().min(1),
  loketId: z.string().trim().min(1),
  shiftId: z.string().trim().min(1),
  shiftDayId: z.string().trim().min(1),
});

const shiftTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const shiftSchema = z.object({
  shiftDayId: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  jamMulai: shiftTimeSchema,
  jamSelesai: shiftTimeSchema,
});

export async function getPenugasanOptionsAction() {
  const token = await getServerToken();
  const status = workspaceAccessStatus(token, 'admin_ipp');
  if (status === 401) return { error: 'Sesi berakhir. Silakan masuk kembali.' };
  if (status === 403)
    return { error: 'Akun Anda tidak memiliki akses ke penugasan shift.' };

  try {
    const kodeIpp =
      token?.kodeIpp ||
      (await getProfile(token?.accessToken, token?.tokenType))?.kodeIpp;
    if (!kodeIpp) return { error: 'Akun Anda belum terhubung dengan IPP.' };

    const [employees, lokets] = await Promise.all([
      getOperators(),
      getLokets(),
    ]);
    return {
      employees: employees
        .filter((employee) => employee.kodeIpp === kodeIpp)
        .map(({ id, nama }) => ({ id, nama })),
      lokets,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : 'Gagal memuat daftar pegawai dan loket.',
    };
  }
}

export async function createPenugasanAction(input: unknown) {
  const parsed = penugasanSchema.safeParse(input);
  if (!parsed.success)
    return { error: 'Lengkapi pegawai, loket, shift, dan hari penugasan.' };

  try {
    await createPenugasan(parsed.data);
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : 'Gagal menambah penugasan.',
    };
  }

  revalidatePath('/admin-ipp/penugasan-shift');
  return { success: true };
}

export async function createShiftAction(input: unknown) {
  const parsed = shiftSchema.safeParse(input);
  if (!parsed.success)
    return { error: 'Lengkapi hari, nama, jam mulai, dan jam selesai shift.' };

  try {
    await createShift(parsed.data);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Gagal menambah shift.',
    };
  }

  revalidatePath('/admin-ipp/penugasan-shift');
  return { success: true };
}

export async function createShiftDayAction(value: string) {
  const day = SHIFT_DAY_NAMES.find((name) => name === value);
  if (!day) return { error: 'Pilih nama hari yang valid.' };

  try {
    await createShiftDay(day);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Gagal menambah hari.',
    };
  }

  revalidatePath('/admin-ipp/penugasan-shift');
  return { success: true };
}
