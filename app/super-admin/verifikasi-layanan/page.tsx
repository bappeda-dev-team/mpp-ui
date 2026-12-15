import MasterDataView from '@/components/admin/master-data-view';
import { getServerToken } from '@/lib/server-token';
import {
  getLayananByJenisId,
  getPengajuanVerifikasi,
} from '@/services/jenis-layanan.service';

export default async function VerificationPage() {
  const token = await getServerToken();
  const pengajuan = await getPengajuanVerifikasi(
    'pending',
    token?.accessToken,
    token?.tokenType,
  );

  // A submission can refer to a service type without embedding its services.
  const missingServiceNames = pengajuan.flatMap(
    ({ layanan, jenisLayananId }) =>
      !layanan?.trim() && jenisLayananId ? [jenisLayananId] : [],
  );
  const layananByJenis = new Map(
    await Promise.all(
      [...new Set(missingServiceNames)].map(async (jenisId) => {
        try {
          const layanan = await getLayananByJenisId(
            jenisId,
            token?.accessToken,
            token?.tokenType,
          );
          const names = layanan
            .map((entry) => entry.layanan.trim())
            .filter(Boolean);
          return [
            jenisId,
            [...new Set(names)].join(', ') || 'Belum ada layanan',
          ] as const;
        } catch {
          return [jenisId, 'Nama layanan tidak dapat dimuat'] as const;
        }
      }),
    ),
  );

  return (
    <MasterDataView
      title="Verifikasi Layanan"
      description="Tinjau pengajuan layanan dari Admin IPP sebelum dipublikasikan."
      columns={['Layanan', 'Jenis layanan', 'IPP', 'Status']}
      rows={pengajuan.map((item) => ({
        id: item.id,
        values: [
          item.layanan?.trim() ||
            layananByJenis.get(item.jenisLayananId ?? '') ||
            'Nama layanan tidak tersedia',
          item.jenisLayanan ?? '—',
          item.ipp ?? item.namaIpp ?? '—',
          item.status,
        ],
      }))}
      itemLabel="pengajuan"
      searchPlaceholder="Cari layanan, jenis layanan, atau IPP"
    />
  );
}
