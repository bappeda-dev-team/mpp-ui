import { NextResponse } from 'next/server';
import { getIpps } from '@/services/ipp.service';
import { getJenisLayananByKodeIpp } from '@/services/jenis-layanan.service';
import { getServerToken } from '@/lib/server-token';

export const dynamic = 'force-dynamic';

export async function GET() {
  const token = await getServerToken();

  try {
    const ipps = await getIpps();
    const jenisLayananByIpp = await Promise.all(
      ipps.map(async (ipp) => ({
        ipp,
        jenisLayanan: await getJenisLayananByKodeIpp(
          ipp.kodeIpp,
          token?.accessToken,
          token?.tokenType,
        ),
      })),
    );

    const rows = jenisLayananByIpp.flatMap(({ ipp, jenisLayanan }) =>
      jenisLayanan.map((item) => ({
        id: `${ipp.id}-${item.id}`,
        values: [
          item.jenisLayanan,
          item.namaIpp,
          item.kodeGerai,
          item.status,
          item.kuota.toString(),
          item.sisaKuota.toString(),
        ],
      })),
    );

    return NextResponse.json({ success: true, data: { rows } });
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
