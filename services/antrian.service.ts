import 'server-only';

import { getBasicAuthHeader } from '@/services/auth.service';

export async function fetchAntrianApi(path: string, options: RequestInit = {}) {
  const baseUrl = process.env.MPP_API_BASE_URL?.trim().replace(/\/+$/, '');
  const authorization = getBasicAuthHeader();
  if (!baseUrl || !authorization) {
    return Response.json(
      { success: false, message: 'Konfigurasi API antrean belum lengkap.' },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${baseUrl}/api/v1${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        Authorization: authorization,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      cache: 'no-store',
      redirect: 'error',
    });

    if (response.status === 204) return new Response(null, { status: 204 });
    const result: unknown = await response.json();
    return Response.json(result, { status: response.status });
  } catch {
    return Response.json(
      { success: false, message: 'Gagal terhubung ke API antrean.' },
      { status: 502 },
    );
  }
}
