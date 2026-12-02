'use server';

import { revalidatePath } from 'next/cache';
import { getServerToken } from '@/lib/server-token';
import { workspaceAccessStatus } from '@/lib/workspace-access';
import { createOperator } from '@/services/pegawai.service';

export async function createPegawaiAction(input: {
  nama: string;
  nip: string;
  email: string;
  password: string;
}) {
  const status = workspaceAccessStatus(await getServerToken(), 'admin_ipp');
  if (status === 401) return { error: 'Sesi berakhir. Silakan masuk kembali.' };
  if (status === 403)
    return { error: 'Role akun Anda tidak memiliki izin menambah pegawai.' };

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
    return {
      error:
        error instanceof Error ? error.message : 'Gagal menambahkan pegawai.',
    };
  }
}
