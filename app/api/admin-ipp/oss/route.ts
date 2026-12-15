import { getLocalTimeZone } from '@/lib/date';
import { requestOss } from '@/services/oss.service';

function requestMonth(request: Request, method: 'GET' | 'DELETE') {
  const selectedMonth = new URL(request.url).searchParams.get('bulan');
  const bulan =
    selectedMonth ?? (method === 'GET' ? getLocalTimeZone().slice(0, 7) : '');

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) {
    return Response.json(
      { message: 'Pilih bulan data OSS yang valid.' },
      { status: 400 },
    );
  }

  return requestOss({ method, bulan, signal: request.signal });
}

export function GET(request: Request) {
  return requestMonth(request, 'GET');
}

export function DELETE(request: Request) {
  return requestMonth(request, 'DELETE');
}
