'use server';

import { revalidatePath } from 'next/cache';
import { getServerToken } from '@/lib/server-token';
import { createOperator } from '@/services/pegawai.service';

export async function createPegawaiAction(input: {
  nama: string;
  nip: string;
  email: string;
  password: string;
}) {
  const token = await getServerToken();
  if (!token?.accessToken) return { error: 'Sesi berakhir. Silakan masuk kembali.' };

  const nama = input.nama.trim();
  const nip = input.nip.trim();
  const email = input.email.trim().toLowerCase();
  if (!nama || !email || !input.password || !/^[0-9]{18}$/.test(nip)) {
    return { error: 'Lengkapi data pegawai dengan benar.' };
  }

  try {
    await createOperator({ nama, nip, email, password: input.password });
    revalidatePath('/admin-ipp/data-master/pegawai');
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal menambahkan pegawai.' };
  }
}
