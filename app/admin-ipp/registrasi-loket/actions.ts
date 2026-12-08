'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createLoket } from '@/services/loket.service';

const createLoketSchema = z.object({
  nomor_loket: z.string().trim().min(1),
});

export async function createLoketAction(input: unknown) {
  const parsed = createLoketSchema.safeParse(input);
  if (!parsed.success) return { error: 'Isi nomor loket.' };

  try {
    await createLoket(parsed.data);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Gagal menambah loket.',
    };
  }

  revalidatePath('/admin-ipp/registrasi-loket');
  return { success: true };
}
