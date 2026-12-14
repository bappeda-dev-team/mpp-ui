import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';
import { requestPegawaiIdentity } from '@/services/pegawai-identitas.service';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { nip?: unknown };
    if (typeof payload.nip !== 'string' || !payload.nip) {
      return NextResponse.json(
        {
          statusCode: 400,
          success: false,
          message: 'NIP wajib diisi.',
          data: null,
        },
        { status: 400 },
      );
    }

    const response = await requestPegawaiIdentity(
      { nip: payload.nip },
      await getServerToken(),
    );
    const result = await response.json().catch(() => null);

    return NextResponse.json(
      result ?? {
        statusCode: response.status,
        success: false,
        message: 'Respons decrypt tidak valid.',
        data: null,
      },
      { status: response.status },
    );
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 500,
        success: false,
        message: error instanceof Error ? error.message : 'Gagal decrypt NIP.',
        data: null,
      },
      { status: 500 },
    );
  }
}
