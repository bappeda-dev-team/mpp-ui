import { getServerToken } from '@/lib/server-token';
import { workspaceAccessStatus } from '@/lib/workspace-access';

type OssRequest =
  | { method: 'GET'; bulan: string; signal: AbortSignal; format?: 'pdf' }
  | { method: 'DELETE'; bulan: string; signal: AbortSignal }
  | { method: 'POST'; bulan: string; file: File }
  | { method: 'PUT'; id: string; tanggalTerbit: string };

export async function requestOss(input: OssRequest): Promise<Response> {
  const token = await getServerToken();
  const status = workspaceAccessStatus(token, 'admin_ipp');
  if (status || !token?.accessToken) {
    return Response.json(
      { message: status === 403 ? 'Akses ditolak.' : 'Anda belum login.' },
      { status: status ?? 401 },
    );
  }

  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) {
    return Response.json(
      { message: 'MPP_API_BASE_URL belum dikonfigurasi.' },
      { status: 500 },
    );
  }

  let path = '/api/v1/admin/oss';
  const headers = new Headers({
    Accept: 'application/json',
    Authorization: `${token.tokenType ?? 'Bearer'} ${token.accessToken}`,
  });
  const options: RequestInit = {
    method: input.method,
    headers,
    cache: 'no-store',
  };

  switch (input.method) {
    case 'GET':
    case 'DELETE': {
      const query = new URLSearchParams({ bulan: input.bulan });
      if (input.method === 'GET' && input.format) {
        path += '/download';
        query.set('format', input.format);
        headers.set('Accept', 'application/pdf');
      }
      path += `?${query}`;
      options.signal = input.signal;
      break;
    }
    case 'POST': {
      path += '/import';
      const body = new FormData();
      body.set('bulan', input.bulan);
      body.set('file', input.file);
      options.body = body;
      break;
    }
    case 'PUT':
      path += `/rows/${encodeURIComponent(input.id)}/tanggal-terbit`;
      headers.set('Content-Type', 'application/json');
      options.body = JSON.stringify({ tanggalTerbit: input.tanggalTerbit });
      break;
  }

  try {
    const response = await fetch(new URL(path, baseUrl), options);
    if (input.method === 'GET' && input.format && response.ok) {
      const contentType = response.headers.get('Content-Type');
      const mediaType = contentType?.split(';')[0].trim().toLowerCase();
      if (
        !response.body ||
        (mediaType !== 'application/pdf' &&
          mediaType !== 'application/octet-stream')
      ) {
        const result = await response.json().catch(() => null);
        return Response.json(
          {
            message: result?.message || 'API OSS tidak mengembalikan file PDF.',
          },
          { status: 502 },
        );
      }

      return new Response(response.body, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="oss-${input.bulan}.pdf"`,
          'Cache-Control': 'private, no-store',
        },
      });
    }
    if (response.status === 204 || response.status === 205) {
      return new Response(null, { status: response.status });
    }
    const result: unknown = await response.json().catch(() => null);
    return Response.json(result, {
      status: response.status,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return Response.json(
      { message: 'API OSS tidak dapat dihubungi.' },
      { status: 502 },
    );
  }
}
