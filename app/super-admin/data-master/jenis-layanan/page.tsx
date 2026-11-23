import MasterDataView from '@/components/admin/master-data-view';
import { getIpps } from '@/services/ipp.service';
import { getJenisLayananByKodeIpp } from '@/services/jenis-layanan.service';

function getTodayInJakarta() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const value = Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );

  return `${value.year}-${value.month}-${value.day}`;
}

export default async function MasterServiceTypesPage() {
  const today = getTodayInJakarta();
  const ipps = await getIpps();
  const jenisLayananByIpp = await Promise.all(
    ipps.map(async (ipp) => ({
      ipp,
      jenisLayanan: await getJenisLayananByKodeIpp(ipp.kodeIpp, today),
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

  return (
    <MasterDataView
      title="Master Jenis Layanan"
      description="Daftar jenis layanan setiap IPP berdasarkan data layanan MPP hari ini."
      columns={[
        'Jenis layanan',
        'IPP',
        'Kode gerai',
        'Status',
        'Kuota',
        'Sisa kuota',
      ]}
      rows={rows}
      itemLabel="jenis layanan"
      searchPlaceholder="Cari jenis layanan, IPP, atau kode gerai"
    />
  );
}
