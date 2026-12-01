import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';
import { verifyJenisLayanan } from '@/services/jenis-layanan.service';

export async function PUT(request: Request) {
  const token = await getServerToken();
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    status_verifikasi?: string;
    catatan?: string;
  } | null;

  if (!body?.id || !body.status_verifikasi) {
    return NextResponse.json(
      { success: false, message: 'ID dan status verifikasi wajib diisi.' },
      { status: 400 },
    );
  }

  try {
    const data = await verifyJenisLayanan(
      body.id,
      body.status_verifikasi,
      body.catatan ?? '',
      token?.accessToken,
      token?.tokenType,
    );

    return NextResponse.json({
      success: true,
      message: 'Jenis layanan berhasil diverifikasi.',
      data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal memverifikasi jenis layanan.',
      },
      { status: 500 },
    );
  }
}
