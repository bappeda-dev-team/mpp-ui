'use server';

import { revalidatePath } from 'next/cache';
import { getServerToken } from '@/lib/server-token';
import {
  createJenisLayanan,
  createLayanan,
  submitJenisLayanan,
  updateJenisLayanan,
  updateLayanan,
  type CreateRequestJenisLayanan,
  type CreateRequestLayanan,
  type UpdateRequestJenisLayanan,
  type UpdateRequestLayanan,
} from '@/services/jenis-layanan.service';

export async function createJenisLayananAction(
  input: CreateRequestJenisLayanan,
) {
  const token = await getServerToken();

  try {
    const data = await createJenisLayanan(
      input,
      token?.accessToken,
      token?.tokenType,
    );
    revalidatePath('/admin-ipp/data-master/jenis-layanan');

    return { success: true as const, data };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error
          ? error.message
          : 'Jenis layanan belum dapat ditambahkan.',
    };
  }
}

export async function updateJenisLayananAction(
  jenisId: string,
  input: UpdateRequestJenisLayanan,
) {
  const token = await getServerToken();

  try {
    const data = await updateJenisLayanan(
      jenisId,
      input,
      token?.accessToken,
      token?.tokenType,
    );
    revalidatePath('/admin-ipp/data-master/jenis-layanan');
    revalidatePath(`/admin-ipp/data-master/jenis-layanan/${jenisId}`);
    return { success: true as const, data };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'Jenis layanan belum dapat diubah.',
    };
  }
}

export async function createLayananAction(input: CreateRequestLayanan) {
  const token = await getServerToken();

  try {
    const data = await createLayanan(
      input,
      token?.accessToken,
      token?.tokenType,
    );
    revalidatePath(`/admin-ipp/data-master/jenis-layanan/${input.jenisId}`);

    return { success: true as const, data };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error
          ? error.message
          : 'Layanan belum dapat ditambahkan.',
    };
  }
}

export async function updateLayananAction(
  layananId: string,
  input: UpdateRequestLayanan,
) {
  const token = await getServerToken();

  try {
    const data = await updateLayanan(
      layananId,
      input,
      token?.accessToken,
      token?.tokenType,
    );
    revalidatePath(`/admin-ipp/data-master/jenis-layanan/${input.jenisId}`);
    revalidatePath('/admin-ipp/kelola-layanan');
    return { success: true as const, data };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'Layanan belum dapat diubah.',
    };
  }
}

export async function submitJenisLayananAction(jenisId: string) {
  const token = await getServerToken();

  try {
    const data = await submitJenisLayanan(
      jenisId,
      token?.accessToken,
      token?.tokenType,
    );
    revalidatePath('/admin-ipp/data-master/jenis-layanan');
    revalidatePath(`/admin-ipp/data-master/jenis-layanan/${jenisId}`);

    return { success: true as const, data };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error
          ? error.message
          : 'Layanan belum dapat diajukan.',
    };
  }
}
