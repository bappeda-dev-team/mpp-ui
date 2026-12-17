import { z } from 'zod';
import { checkInAntrian, getCheckInAccess } from '@/services/antrian.service';

const inputSchema = z.object({ code: z.string().trim().min(1).max(4096) });
const resultSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: z.unknown().optional(),
});
const queueNumberSchema = z.union([z.string().trim().min(1), z.number()]);
const ticketIdSchema = z.union([
  z
    .string()
    .trim()
    .regex(/^[\w.-]{1,128}$/)
    .refine((id) => id !== '.' && id !== '..'),
  z.number().int().nonnegative(),
]);
const ticketSchema = z.object({
  id: ticketIdSchema,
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

  const tickets = z
    .array(ticketSchema)
    .min(1)
    .safeParse(
      Array.isArray(result?.data) ? result.data : [result?.data ?? rawResult],
    );
  if (!tickets.success) {
    return failure(
      502,
      'Respons check-in belum memuat ID tiket. Minta petugas memeriksa status antrean.',
    );
  }

  const data = tickets.data.map((ticket) => ({
    id: String(ticket.id),
    nomorAntrean: ticket.nomorAntrean ?? ticket.nomor_antrean,
  }));
  if (data.some((ticket) => ticket.nomorAntrean == null)) {
    return failure(
      502,
      'Nomor antrean belum tersedia. Minta petugas memeriksa status antrean.',
    );
  }

  return Response.json({
    success: true,
    data: data.map((ticket) => ({
      ...ticket,
      nomorAntrean: String(ticket.nomorAntrean),
    })),
  });
}
