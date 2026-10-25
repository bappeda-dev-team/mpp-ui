import MasterDataView from '@/components/admin/master-data-view';
import { masterOpds } from '@/lib/service-types';

export default function MasterOpdPage() {
  return (
    <MasterDataView
      title="Master OPD"
      description="Daftar kode dan nama seluruh perangkat daerah yang terhubung ke MPP."
      columns={['Kode OPD', 'Nama OPD']}
      rows={masterOpds.map((agency) => ({
        id: agency.id,
        values: [agency.id, agency.name],
      }))}
    />
  );
}
