import { NextResponse } from 'next/server';
import { getServerToken } from '@/lib/server-token';
import {
  getLayananByJenisId,
  getPengajuanVerifikasi,
  type JenisLayananByIpp,
} from '@/services/jenis-layanan.service';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = await getServerToken();

  try {
    const [layanan, pending, approved] = await Promise.all([
      getLayananByJenisId(id, token?.accessToken, token?.tokenType),
      getPengajuanVerifikasi('pending', token?.accessToken, token?.tokenType),
      getPengajuanVerifikasi('approved', token?.accessToken, token?.tokenType),
    ]);
    const submission = [...pending, ...approved].find(
      (item) => item.jenisLayananId === id,
    );
    const status =
      submission?.status === 'approved' ||
      submission?.statusVerifikasi === 'approved'
        ? 'approved'
        : 'pending';
    const firstService = layanan[0];

    if (!submission && layanan.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Jenis layanan tidak ditemukan.' },
        { status: 404 },
      );
    }

    const item: JenisLayananByIpp = {
      id,
      jenisLayanan: submission?.jenisLayanan ?? 'Jenis layanan',
      kodeGerai: firstService?.kodeGerai ?? '—',
      namaIpp: submission?.namaIpp ?? firstService?.ipp ?? '—',
      kuota: submission?.kuotaHarian ?? 0,
      jadwal: firstService?.jadwal ?? [],
      status,
      kuotaTerpakai: 0,
      sisaKuota: submission?.revision ?? 0,
    };

    return NextResponse.json({ success: true, data: { item, layanan } });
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
