'use server';

import { revalidatePath } from 'next/cache';
import { createIpp, type CreateIppInput } from '@/services/ipp.service';

export async function createIppAction(input: CreateIppInput) {
  try {
    const ipp = await createIpp(input);
    revalidatePath('/super-admin/data-master/ipp');

    return { success: true as const, ipp };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'IPP belum dapat ditambahkan.',
    };
  }
}
