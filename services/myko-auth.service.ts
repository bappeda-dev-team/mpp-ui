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

const registerInputSchema = z.object({
  nama: z.string().trim().min(1, 'Isi nama lengkap.'),
  alamat: z.string().trim().min(1, 'Isi alamat.'),
  email: z.string().trim().pipe(z.email('Masukkan email yang valid.')),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, 'NIK harus terdiri dari 16 digit.'),
  jenis_kelamin: z.enum(['L', 'P'], 'Pilih jenis kelamin.'),
  tempat_lahir: z.string().trim().min(1, 'Isi tempat lahir.'),
  tanggal_lahir: z.iso.date('Masukkan tanggal lahir yang valid.'),
  nomor_telepon: z.string().trim().min(1, 'Isi nomor telepon.'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
  captcha_id: z.string().trim().min(1, 'Muat kode captcha terlebih dahulu.'),
  captcha_answer: z.string().trim().min(1, 'Isi kode captcha.').max(8),
});

const registerResponseSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
});

export type RegisterMykoInput = z.input<typeof registerInputSchema>;
type RegisterResult = { ok: true } | { ok: false; message: string };

export async function registerMyko(
  input: RegisterMykoInput,
): Promise<RegisterResult> {
  const parsed = registerInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? 'Data pendaftaran tidak valid.',
    };
  }

  const baseUrl = process.env.MPP_API_BASE_URL;
  const authorization = getBasicAuthHeader();
  if (!baseUrl || !authorization) {
    return { ok: false, message: 'Layanan pendaftaran warga belum tersedia.' };
  }

  let response: Response;
  try {
    response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/user/auth/register`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: JSON.stringify(parsed.data),
        cache: 'no-store',
      },
    );
  } catch {
    return {
      ok: false,
      message: 'Gagal menghubungi layanan pendaftaran. Silakan coba lagi.',
    };
  }

  const result = registerResponseSchema.safeParse(
    await response.json().catch(() => null),
  );
  const data = result.success ? result.data : undefined;
  if (
    response.ok &&
    data?.success !== false &&
    (data?.success || response.status === 201 || response.status === 204)
  ) {
    return { ok: true };
  }

  if (response.status === 429) {
    return {
      ok: false,
      message: 'Terlalu banyak percobaan daftar. Silakan coba lagi nanti.',
    };
  }

  const message = response.status < 500 ? data?.message?.trim() : undefined;
  return {
    ok: false,
    message:
      message ||
      'Gagal membuat akun. Periksa data dan kode captcha, lalu coba lagi.',
  };
}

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
