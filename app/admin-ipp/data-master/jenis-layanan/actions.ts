'use server';

import { revalidatePath } from 'next/cache';
import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import {
  createJenisLayanan,
  createLayanan,
  deleteLayanan,
  getJenisLayananByKodeIpp,
  getLayananByJenisId,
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
        error instanceof Error
          ? error.message
          : 'Jenis layanan belum dapat diubah.',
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

async function getLayananMutationAccess(jenisId: string, layananId: string) {
  const token = await getServerToken();
  const accessToken = token?.accessToken;
  const tokenType =
    typeof token?.tokenType === 'string' ? token.tokenType : undefined;
  if (!accessToken) throw new Error('Sesi berakhir. Silakan masuk kembali.');

  const profile = await getProfile(accessToken, tokenType);
  if (!profile?.kodeIpp)
    throw new Error('Akun Anda belum terhubung dengan IPP.');

  const jenisLayanan = await getJenisLayananByKodeIpp(
    profile.kodeIpp,
    accessToken,
    tokenType,
  );
  const jenis = jenisLayanan.find(({ id }) => id === jenisId);
  if (!jenis) throw new Error('Jenis layanan tidak ditemukan.');

  if ((jenis.statusVerifikasi ?? jenis.status)?.toLowerCase() === 'pending') {
    throw new Error(
      'Layanan ini sudah diajukan, tunggu verifikasi dari super admin.',
    );
  }

  const layanan = await getLayananByJenisId(jenis.id, accessToken, tokenType);
  if (!layanan.some(({ id }) => id === layananId)) {
    throw new Error('Layanan tidak ditemukan.');
  }

  return { accessToken, tokenType };
}

export async function updateLayananAction(
  layananId: string,
  input: UpdateRequestLayanan,
) {
  try {
    const { accessToken, tokenType } = await getLayananMutationAccess(
      input.jenisId,
      layananId,
    );
    const data = await updateLayanan(layananId, input, accessToken, tokenType);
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

export async function deleteLayananAction(jenisId: string, layananId: string) {
  try {
    const { accessToken, tokenType } = await getLayananMutationAccess(
      jenisId,
      layananId,
    );
    await deleteLayanan(layananId, accessToken, tokenType);
    revalidatePath(`/admin-ipp/data-master/jenis-layanan/${jenisId}`);
    revalidatePath('/admin-ipp/kelola-layanan');
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'Layanan belum dapat dihapus.',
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
