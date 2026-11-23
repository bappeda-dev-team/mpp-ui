import MasterDataView from '@/components/admin/master-data-view';
import { getServerToken } from '@/lib/server-token';
import { getPengajuanVerifikasi } from '@/services/jenis-layanan.service';

export default async function VerificationPage() {
  const token = await getServerToken();
  const pengajuan = await getPengajuanVerifikasi(
    'pending',
    token?.accessToken,
    token?.tokenType,
  );

  return (
    <MasterDataView
      title="Verifikasi Layanan"
      description="Tinjau pengajuan layanan dari Admin IPP sebelum dipublikasikan."
      columns={['Layanan', 'Jenis layanan', 'IPP', 'Kode IPP', 'Status']}
      rows={pengajuan.map((item) => ({
        id: item.id,
        values: [
          item.layanan ?? '—',
          item.jenisLayanan ?? '—',
          item.ipp ?? '—',
          item.kodeIpp ?? '—',
          item.status,
        ],
      }))}
      itemLabel="pengajuan"
      searchPlaceholder="Cari layanan, jenis layanan, atau IPP"
    />
  );
}
