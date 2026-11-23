import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';

export const dynamic = 'force-dynamic';

const baseUrl =
  process.env.MPP_API_BASE_URL ?? 'https://layananmpp-be-png.zeabur.app';

export async function POST() {
  const token = await getServerToken();

  if (token?.accessToken) {
    try {
      await fetch(`${baseUrl}/api/v1/auth/logout`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `${token.tokenType ?? 'Bearer'} ${token.accessToken}`,
        },
        cache: 'no-store',
      });
    } catch {
      // Sesi lokal tetap dihapus meski backend tidak dapat dihubungi.
    }
  }

  return NextResponse.json({ success: true });
}
