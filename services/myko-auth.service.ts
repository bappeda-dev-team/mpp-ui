import 'server-only';

import { z } from 'zod';
import type { UserAccount } from '@/app/myko/antrian/comp/types';
import { getBasicAuthHeader } from '@/services/auth.service';

const loginEnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.unknown(),
});
const loginResponseSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.string().optional(),
  expiresAt: z.string().optional(),
  user: z.object({
    userId: z.string().min(1),
    nik: z.string(),
    nama: z.string(),
    alamat: z.string(),
    email: z.string(),
    jenisKelamin: z.enum(['L', 'P']),
    tempatLahir: z.string(),
    tanggalLahir: z.string(),
    nomorTelepon: z.string(),
  }),
});

export async function loginMyko({
  email,
  password,
  captcha_id,
  captcha_answer,
}: {
  email: string;
  password: string;
  captcha_id: string;
  captcha_answer: string;
}) {
  const baseUrl = process.env.MPP_API_BASE_URL;
  const authorization = getBasicAuthHeader();
  if (!baseUrl) throw new Error('Layanan login warga belum tersedia.');

  let response: Response;
  try {
    response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/user/auth/login`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(authorization ? { Authorization: authorization } : {}),
        },
        body: JSON.stringify({ email, password, captcha_id, captcha_answer }),
        cache: 'no-store',
      },
    );
  } catch {
    throw new Error('Tidak dapat menghubungi layanan login warga.');
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error('Email, kata sandi, atau kode captcha salah.');
  }
  if (response.status === 429) {
    throw new Error('Terlalu banyak percobaan masuk. Silakan coba lagi nanti.');
  }

  const result: unknown = await response.json().catch(() => null);
  const envelope = loginEnvelopeSchema.safeParse(result);
  if (!response.ok || !envelope.success || !envelope.data.success) {
    throw new Error('Gagal masuk. Periksa email, kata sandi, dan kode captcha.');
  }

  const parsed = loginResponseSchema.safeParse(envelope.data.data);
  if (!parsed.success) throw new Error('Data akun warga tidak lengkap.');

  const user = parsed.data.user;
  const profile: UserAccount = {
    nik: user.nik,
    nama: user.nama,
    alamat: user.alamat,
    email: user.email,
    jenisKelamin: user.jenisKelamin === 'L' ? 'laki-laki' : 'perempuan',
    tempatLahir: user.tempatLahir,
    tanggalLahir: user.tanggalLahir,
    noTelp: user.nomorTelepon,
  };
  return {
    id: user.userId,
    accessToken: parsed.data.accessToken,
    tokenType: parsed.data.tokenType,
    expiresAt: parsed.data.expiresAt,
    profile,
  };
}
