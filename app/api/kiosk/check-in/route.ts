import { z } from 'zod';
import { checkInAntrian, getCheckInAccess } from '@/services/antrian.service';

const inputSchema = z.object({ code: z.string().trim().min(1).max(4096) });
const resultSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: z.unknown().optional(),
});
const queueNumberSchema = z.union([z.string().trim().min(1), z.number()]);
const ticketSchema = z.object({
  nomorAntrean: queueNumberSchema.nullish(),
  nomor_antrean: queueNumberSchema.nullish(),
});

function failure(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  const access = await getCheckInAccess();
  if (access.status === 401)
    return failure(401, 'Sesi petugas berakhir. Hubungi petugas.');
  if (access.status === 403)
    return failure(
      403,
      'Masuk dengan akun petugas untuk menggunakan check-in.',
    );

  if (
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  ) {
    return failure(415, 'Gunakan format JSON untuk check-in.');
  }
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return failure(400, 'Masukkan kode booking yang valid.');

  const response = await checkInAntrian(
    input.data.code,
    access.authorization,
    request.signal,
  );
  const rawResult: unknown = await response.json().catch(() => null);
  const result = resultSchema.safeParse(rawResult).data;
  if (!response.ok || result?.success === false) {
    const status = response.ok ? 422 : response.status;
    const message = status < 500 ? result?.message?.trim() : undefined;
    return failure(
      status,
      message || 'Check-in belum berhasil. Coba lagi atau hubungi petugas.',
    );
  }

  const ticket = ticketSchema.safeParse(result?.data ?? rawResult).data;
  const number = ticket?.nomorAntrean ?? ticket?.nomor_antrean;
  return Response.json({
    success: true,
    data: number == null ? null : { nomorAntrean: String(number) },
  });
}
