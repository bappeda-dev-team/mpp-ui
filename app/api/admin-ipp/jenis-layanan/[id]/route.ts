import { NextResponse } from 'next/server';
import { getLocalTimeZone } from '@/lib/date';
import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import {
  getJenisLayananByKodeIpp,
  getLayananByJenisId,
} from '@/services/jenis-layanan.service';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = await getServerToken();
  const profile = await getProfile(token?.accessToken, token?.tokenType);
  const kodeIpp = profile?.kodeIpp;

  if (!kodeIpp) {
    return NextResponse.json(
      { success: false, message: 'Akun Anda belum terhubung dengan IPP.' },
      { status: 400 },
    );
  }

  try {
    const [items, layanan] = await Promise.all([
      getJenisLayananByKodeIpp(
        kodeIpp,
        getLocalTimeZone(),
        token?.accessToken,
        token?.tokenType,
      ),
      getLayananByJenisId(id, token?.accessToken, token?.tokenType),
    ]);

    const item = items.find((entry) => entry.id === id);

    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Jenis layanan tidak ditemukan.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: { item, layanan },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal memuat detail jenis layanan.',
      },
      { status: 500 },
    );
  }
}
