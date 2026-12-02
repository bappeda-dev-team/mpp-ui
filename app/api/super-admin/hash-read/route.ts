import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const baseUrl = process.env.MPP_API_BASE_URL;
    if (!baseUrl) throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');

    const payload = (await request.json()) as { hash?: unknown };
    if (typeof payload.hash !== 'string' || !payload.hash) {
      return NextResponse.json(
        {
          statusCode: 400,
          success: false,
          message: 'Hash wajib diisi.',
          data: null,
        },
        { status: 400 },
      );
    }

    const token = await getServerToken();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (token?.accessToken) {
      headers.Authorization = `${token.tokenType ?? 'Bearer'} ${token.accessToken}`;
    }

    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/hash/read`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ hash: payload.hash }),
      cache: 'no-store',
    });
    const result = await response.json().catch(() => null);

    return NextResponse.json(
      result ?? {
        statusCode: response.status,
        success: false,
        message: 'Respons hash read tidak valid.',
        data: null,
      },
      { status: response.status },
    );
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 500,
        success: false,
        message: error instanceof Error ? error.message : 'Gagal membaca hash.',
        data: null,
      },
      { status: 500 },
    );
  }
}
