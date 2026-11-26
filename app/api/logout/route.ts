import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';
import { logoutUser } from '@/services/auth.service';

export const dynamic = 'force-dynamic';

export async function POST() {
  const token = await getServerToken();

  try {
    await logoutUser(
      token?.accessToken as string | undefined,
      token?.tokenType as string | undefined,
    );
  } catch {
    // Sesi lokal tetap dihapus meski backend tidak dapat dihubungi.
  }

  return NextResponse.json({ success: true });
}
