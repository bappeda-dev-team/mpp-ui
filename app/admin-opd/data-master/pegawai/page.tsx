import { counters } from '@/lib/mpp-data';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import PegawaiView from './pegawai-view';

const counterAgencies: Record<string, string> = {
  '01': 'Disdukcapil',
  '02': 'Disdukcapil',
  '03': 'DPMPTSP',
  '04': 'Disdukcapil',
  '05': 'Bapenda',
  '06': 'BPJS Kesehatan',
};

const operatorDetails: Record<string, { nip: string; email: string }> = {
  '01': {
    nip: '199104122019032006',
    email: 'sinta.rahma@mpp.go.id',
  },
  '02': {
    nip: '199008252018031004',
    email: 'raka.aditya@mpp.go.id',
  },
  '03': {
    nip: '199306182020122008',
    email: 'dewi.lestari@mpp.go.id',
  },
  '04': {
    nip: '199209072019032011',
    email: 'maya.putri@mpp.go.id',
  },
  '05': {
    nip: '198911142017031003',
    email: 'bagus.wicaksono@mpp.go.id',
  },
  '06': {
    nip: '199507212021122009',
    email: 'nadia.sari@mpp.go.id',
  },
};

export default function MasterPegawaiPage() {
  return (
    <PegawaiView
      initialRows={[
        {
          id: 'nadia-puspita',
          values: [
            CURRENT_ADMIN_OPD.adminName,
            '198806152014022002',
            'nadia.puspita@mpp.go.id',
            'Admin IPP',
          ],
        },
        ...counters
          .filter(
            (counter) => counterAgencies[counter.id] === CURRENT_ADMIN_OPD.name,
          )
          .map((counter) => ({
            id: `operator-${counter.id}`,
            values: [
              counter.operator,
              operatorDetails[counter.id].nip,
              operatorDetails[counter.id].email,
              'Operator',
            ],
          })),
      ]}
    />
  );
}
