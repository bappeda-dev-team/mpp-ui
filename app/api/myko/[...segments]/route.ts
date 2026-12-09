import { z } from 'zod';
import { fetchAntrianApi } from '@/services/antrian.service';

type RouteParams = { params: Promise<{ segments: string[] }> };

const pengajuanSchema = z.object({
  pemohon: z.object({
    nama: z.string(),
    alamat: z.string(),
    email: z.string(),
    nik: z.string(),
    jenis_kelamin: z.string(),
    tempat_lahir: z.string(),
    tanggal_lahir: z.string(),
    nomor_telepon: z.string(),
  }),
  tanggal_kunjungan: z.string(),
  layanan_ids: z.array(z.string()).min(1),
});

function notFound() {
  return Response.json(
    { success: false, message: 'Endpoint antrean tidak ditemukan.' },
    { status: 404 },
  );
}

export async function GET(request: Request, { params }: RouteParams) {
  const { segments } = await params;
  const [resource, id, related] = segments;
  const options = { signal: request.signal };

  if (segments.length === 1 && resource === 'ipp') {
    return fetchAntrianApi('/ipp', options);
  }
  if (segments.length !== 3 || !id || !/^[\w-]+$/.test(id)) return notFound();

  if (resource === 'ipp' && related === 'jenis-layanan') {
    const tanggal = new URL(request.url).searchParams.get('tanggal');
    const query = tanggal ? `?${new URLSearchParams({ tanggal })}` : '';
    return fetchAntrianApi(`/ipp/${id}/jenis-layanan${query}`, options);
  }
  if (resource === 'jenis-layanan' && related === 'layanan') {
    return fetchAntrianApi(`/jenis-layanan/${id}/layanan`, options);
  }
  return notFound();
}

export async function POST(request: Request, { params }: RouteParams) {
  const { segments } = await params;
  if (segments.length !== 1 || segments[0] !== 'pendaftaran') return notFound();

  if (
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  ) {
    return Response.json(
      {
        success: false,
        message: 'Gunakan format JSON untuk pengajuan antrean.',
      },
      { status: 415 },
    );
  }
  const input = pengajuanSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!input.success) {
    return Response.json(
      { success: false, message: 'Data pengajuan antrean tidak valid.' },
      { status: 400 },
    );
  }

  return fetchAntrianApi('/pendaftaran', {
    method: 'POST',
    body: JSON.stringify(input.data),
  });
}
