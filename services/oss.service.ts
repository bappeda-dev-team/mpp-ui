import { getServerToken } from '@/lib/server-token';
import { workspaceAccessStatus } from '@/lib/workspace-access';

type OssRequest =
  | { method: 'GET' | 'DELETE'; bulan: string; signal: AbortSignal }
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
    case 'DELETE':
      path += `?${new URLSearchParams({ bulan: input.bulan })}`;
      options.signal = input.signal;
      break;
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
