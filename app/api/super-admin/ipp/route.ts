import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';
import { createIpp, getIpps, type CreateIppInput } from '@/services/ipp.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ipps = await getIpps();

    return NextResponse.json({
      statusCode: 200,
      success: true,
      message: 'Success get IPP',
      data: ipps,
    });
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 500,
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal memuat data IPP.',
        data: null,
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const token = await getServerToken();
    const payload = (await request.json()) as {
      kode_ipp?: unknown;
      ipp?: unknown;
      singkatan?: unknown;
      kode_gerai?: unknown;
      logo_img?: unknown;
    };
    const input: CreateIppInput = {
      kodeIpp: typeof payload.kode_ipp === 'string' ? payload.kode_ipp : '',
      ipp: typeof payload.ipp === 'string' ? payload.ipp : '',
      singkatan:
        typeof payload.singkatan === 'string' ? payload.singkatan : '',
      kodeGerai:
        typeof payload.kode_gerai === 'string' ? payload.kode_gerai : '',
      logoImg: typeof payload.logo_img === 'string' ? payload.logo_img : undefined,
    };
    const ipp = await createIpp(
      input,
      token?.accessToken,
      token?.tokenType,
    );

    return NextResponse.json(
      {
        statusCode: 201,
        success: true,
        message: 'Success create IPP',
        data: ipp,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 400,
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal menambahkan IPP.',
        data: null,
      },
      { status: 400 },
    );
  }
}
