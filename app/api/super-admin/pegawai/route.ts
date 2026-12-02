import { NextResponse } from 'next/server';
import {
  createAdminIpp,
  getOperators,
} from '@/services/pegawai.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pegawai = await getOperators();

    return NextResponse.json({
      statusCode: 200,
      success: true,
      message: 'Success get pegawai',
      data: pegawai,
    });
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 500,
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal memuat data pegawai.',
        data: null,
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      nama?: unknown;
      email?: unknown;
      nip?: unknown;
      password?: unknown;
      kode_ipp?: unknown;
    };
    const nama = typeof payload.nama === 'string' ? payload.nama : '';
    const email = typeof payload.email === 'string' ? payload.email : '';
    const nip = typeof payload.nip === 'string' ? payload.nip : '';
    const password =
      typeof payload.password === 'string' ? payload.password : '';
    const kodeIpp =
      typeof payload.kode_ipp === 'string' ? payload.kode_ipp : '';

    if (!nama || !email || !nip || !password || !kodeIpp) {
      return NextResponse.json(
        {
          statusCode: 400,
          success: false,
          message: 'Nama, email, NIP, password, dan kode IPP wajib diisi.',
          data: null,
        },
        { status: 400 },
      );
    }

    const pegawai = await createAdminIpp({
      nama,
      email,
      nip,
      password,
      kodeIpp,
    });

    return NextResponse.json(
      {
        statusCode: 201,
        success: true,
        message: 'Success create Admin IPP',
        data: pegawai,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 400,
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal menambahkan pegawai.',
        data: null,
      },
      { status: 400 },
    );
  }
}
