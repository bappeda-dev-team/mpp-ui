import { requestOss } from '@/services/oss.service';

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const bulan = form?.get('bulan');
  const file = form?.get('file');

  if (typeof bulan !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) {
    return Response.json(
      { message: 'Pilih bulan impor yang valid.' },
      { status: 400 },
    );
  }

  if (
    !(file instanceof File) ||
    !/\.xlsx$/i.test(file.name) ||
    file.size === 0
  ) {
    return Response.json(
      { message: 'Pilih file Excel (.xlsx) yang berisi data.' },
      { status: 400 },
    );
  }

  return requestOss({ method: 'POST', bulan, file });
}
