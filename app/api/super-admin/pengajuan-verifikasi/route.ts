import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';
import { getPengajuanVerifikasi } from '@/services/jenis-layanan.service';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const token = await getServerToken();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') ?? 'pending';

  try {
    const items = await getPengajuanVerifikasi(
      status,
      token?.accessToken,
      token?.tokenType,
    );

    return NextResponse.json({ success: true, data: { items } });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal memuat pengajuan verifikasi.',
      },
      { status: 500 },
    );
  }
}
