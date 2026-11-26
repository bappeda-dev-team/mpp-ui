import { NextResponse } from 'next/server';
import { getLocalTimeZone } from '@/lib/date';
import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import { getJenisLayananByKodeIpp } from '@/services/jenis-layanan.service';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const token = await getServerToken();
  const profile = await getProfile(token?.accessToken, token?.tokenType);
  const kodeIpp = profile?.kodeIpp;

  if (!kodeIpp) {
    return NextResponse.json(
      { success: false, message: 'Akun Anda belum terhubung dengan IPP.' },
      { status: 400 },
    );
  }

  const { searchParams } = new URL(request.url);
  const tanggal = searchParams.get('tanggal') ?? getLocalTimeZone();

  try {
    const items = await getJenisLayananByKodeIpp(
      kodeIpp,
      tanggal,
      token?.accessToken,
      token?.tokenType,
    );

    return NextResponse.json({
      success: true,
      data: {
        items,
        kodeIpp,
        ippName: items[0]?.namaIpp ?? kodeIpp,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal memuat data jenis layanan.',
      },
      { status: 500 },
    );
  }
}
