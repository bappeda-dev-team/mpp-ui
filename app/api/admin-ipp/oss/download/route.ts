import { requestOss } from '@/services/oss.service';

export function GET(request: Request) {
  const bulan = new URL(request.url).searchParams.get('bulan');
  if (!bulan || !/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) {
    return Response.json(
      { message: 'Pilih bulan data OSS yang valid.' },
      { status: 400 },
    );
  }

  return requestOss({
    method: 'GET',
    bulan,
    format: 'pdf',
    signal: request.signal,
  });
}
