import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const baseUrl =
  process.env.MPP_API_BASE_URL ?? 'https://layananmpp-be-png.zeabur.app';

export async function POST() {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    try {
      await fetch(`${baseUrl}/api/v1/auth/logout`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `${session.tokenType ?? 'Bearer'} ${session.accessToken}`,
        },
        cache: 'no-store',
      });
    } catch {
      // Sesi lokal tetap dihapus meski backend tidak dapat dihubungi.
    }
  }

  return NextResponse.json({ success: true });
}
