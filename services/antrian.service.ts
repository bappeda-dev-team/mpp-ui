import 'server-only';

import { getServerToken } from '@/lib/server-token';
import { hasActiveAccessToken } from '@/lib/workspace-access';
import { getBasicAuthHeader } from '@/services/auth.service';

async function requestAntrianApi(
  path: string,
  authorization: string | undefined,
  options: RequestInit = {},
) {
  const baseUrl = process.env.MPP_API_BASE_URL?.trim().replace(/\/+$/, '');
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

export function fetchAntrianApi(path: string, options?: RequestInit) {
  return requestAntrianApi(path, getBasicAuthHeader(), options);
}

export async function getCheckInAccess() {
  const token = await getServerToken();
  if (!hasActiveAccessToken(token)) return { status: 401 } as const;
  if (token.role === 'citizen') return { status: 403 } as const;

  return {
    status: null,
    authorization: `Bearer ${token.accessToken}`,
  } as const;
}

export function checkInAntrian(
  code: string,
  authorization: string,
  signal: AbortSignal,
) {
  return requestAntrianApi('/antrean/check-in', authorization, {
    method: 'POST',
    body: JSON.stringify({ code }),
    signal,
  });
}
