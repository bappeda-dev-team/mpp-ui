import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const baseUrl = process.env.MPP_API_BASE_URL ?? 'https://layananmpp-be-png.zeabur.app';

export async function GET() {
  const username = process.env.MPP_API_BASIC_USERNAME;
  const password = process.env.MPP_API_BASIC_PASSWORD;

  if (!username || !password) {
    return NextResponse.json(
      { message: 'Konfigurasi captcha belum lengkap.' },
      { status: 500 },
    );
  }

  const credentials = Buffer.from(`${username}:${password}`).toString('base64');

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/v1/auth/captcha`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${credentials}`,
      },
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json(
      { message: 'Gagal menghubungi layanan captcha.' },
      { status: 502 },
    );
  }

  const body = await response.json().catch(() => null);
  const data = body?.data;

  if (!response.ok || !data?.image || !data?.captchaId) {
    return NextResponse.json(
      { message: body?.message ?? 'Captcha tidak tersedia.' },
      { status: 502 },
    );
  }

  return NextResponse.json({
    captchaId: data.captchaId as string,
    image: data.image as string,
    expiresAt: data.expiresAt as string,
  });
}
