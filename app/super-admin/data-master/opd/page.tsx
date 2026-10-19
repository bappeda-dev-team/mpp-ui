import MasterDataView from '@/components/admin/master-data-view';
import { agencies } from '@/lib/mpp-data';

const opdCodes: Record<string, string> = {
  disdukcapil: 'OPD-001',
  dpmptsp: 'OPD-002',
  bapenda: 'OPD-003',
  dinkes: 'OPD-004',
  bpjs: 'OPD-005',
  helpdesk: 'OPD-006',
};

export default function MasterOpdPage() {
  return (
    <MasterDataView
      title="Master OPD"
      description="Daftar kode dan nama seluruh perangkat daerah yang terhubung ke MPP."
      columns={['Kode OPD', 'Nama OPD']}
      rows={agencies.map((agency) => ({
        id: agency.id,
        values: [opdCodes[agency.id], agency.name],
      }))}
    />
  );
}
