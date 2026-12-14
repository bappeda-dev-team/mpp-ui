import { z } from 'zod';
import { requestOss } from '@/services/oss.service';

const inputSchema = z.object({
  tanggalTerbit: z
    .string()
    .regex(/^\d{2}-\d{2}-\d{4}$/)
    .refine((value) => {
      return z.iso.date().safeParse(value.split('-').reverse().join('-'))
        .success;
    }),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]+$/.test(id)) {
    return Response.json(
      { message: 'ID baris data OSS tidak valid.' },
      { status: 400 },
    );
  }

  const input = inputSchema.safeParse(await request.json().catch(() => null));

  if (!input.success) {
    return Response.json(
      { message: 'Masukkan Tanggal Terbit yang valid.' },
      { status: 400 },
    );
  }

  return requestOss({
    method: 'PUT',
    id,
    tanggalTerbit: input.data.tanggalTerbit,
  });
}
