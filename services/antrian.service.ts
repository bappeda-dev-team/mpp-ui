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

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  headers.set('Authorization', authorization);
  if (options.body) headers.set('Content-Type', 'application/json');

  try {
    const response = await fetch(`${baseUrl}/api/v1${path}`, {
      ...options,
      headers,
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

export async function getDetailPendaftaran(code: string, signal: AbortSignal) {
  const token = process.env.MPP_API_PETUGAS_TOKEN?.trim();
  const access = token ? null : await getCheckInAccess();
  const authorization = token ? `Bearer ${token}` : access?.authorization;

  if (!authorization) {
    return Response.json(
      {
        success: false,
        message:
          'Tiket belum dapat dimuat ulang karena akses layanan detail belum dikonfigurasi.',
      },
      { status: 503 },
    );
  }

  return requestAntrianApi('/pendaftaran/detail', authorization, {
    headers: { 'X-Registration-Code': code },
    signal,
  });
}

export async function cetakTiketAntrean(
  id: string,
  authorization: string,
  signal: AbortSignal,
) {
  const baseUrl = process.env.MPP_API_BASE_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    return Response.json(
      { success: false, message: 'Konfigurasi API antrean belum lengkap.' },
      { status: 503 },
    );
  }

  try {
    const url = new URL(
      `${baseUrl}/api/v1/antrean/${encodeURIComponent(id)}/cetak`,
    );
    const response = await fetch(url, {
      headers: { Accept: 'text/html', Authorization: authorization },
      signal,
      cache: 'no-store',
      redirect: 'error',
    });
    if (
      !response.ok ||
      !/^text\/html(?:;|$)/i.test(response.headers.get('content-type') ?? '')
    ) {
      return Response.json(
        { success: false, message: 'Dokumen cetak tidak tersedia.' },
        { status: response.ok ? 502 : response.status },
      );
    }

    const html = await response.text();
    const base = `<base href="${url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}">`;
    const withBase = /<head\b[^>]*>/i.test(html)
      ? html.replace(/<head\b[^>]*>/i, (head) => head + base)
      : html.replace(
          /^(?:\s*<!doctype[^>]*>)?(?:\s*<html\b[^>]*>)?/i,
          (opening) => opening + `<head>${base}</head>`,
        );

    return new Response(withBase, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': [
          "default-src 'none'",
          "style-src 'unsafe-inline' https: http:",
          'img-src data: https: http:',
          'font-src data: https: http:',
          `base-uri ${url.origin}`,
          "frame-ancestors 'self'",
          'sandbox allow-same-origin allow-modals',
        ].join('; '),
      },
    });
  } catch {
    return Response.json(
      { success: false, message: 'Gagal memuat dokumen cetak.' },
      { status: 502 },
    );
  }
}
