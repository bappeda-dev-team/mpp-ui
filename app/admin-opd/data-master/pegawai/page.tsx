import MasterDataView from '@/components/admin/master-data-view';
import { counters } from '@/lib/mpp-data';

const counterAgencies: Record<string, string> = {
  '01': 'Disdukcapil',
  '02': 'Disdukcapil',
  '03': 'DPMPTSP',
  '04': 'Disdukcapil',
  '05': 'Bapenda',
  '06': 'BPJS Kesehatan',
};

const operatorDetails: Record<
  string,
  { nip: string; email: string; shift: string }
> = {
  '01': {
    nip: '199104122019032006',
    email: 'sinta.rahma@mpp.go.id',
    shift: 'Shift Pagi',
  },
  '02': {
    nip: '199008252018031004',
    email: 'raka.aditya@mpp.go.id',
    shift: 'Shift Pagi',
  },
  '03': {
    nip: '199306182020122008',
    email: 'dewi.lestari@mpp.go.id',
    shift: 'Shift Pagi',
  },
  '04': {
    nip: '199209072019032011',
    email: 'maya.putri@mpp.go.id',
    shift: 'Shift Pagi',
  },
  '05': {
    nip: '198911142017031003',
    email: 'bagus.wicaksono@mpp.go.id',
    shift: 'Shift Siang',
  },
  '06': {
    nip: '199507212021122009',
    email: 'nadia.sari@mpp.go.id',
    shift: 'Shift Siang',
  },
};

export default function MasterPegawaiPage() {
  return (
    <MasterDataView
      title="Master Pegawai"
      description="Daftar identitas, role, OPD, dan shift pegawai yang mengoperasikan sistem MPP."
      columns={['Nama pegawai', 'NIP', 'Email', 'OPD', 'Role', 'Shift']}
      rows={[
        {
          id: 'admin-mpp',
          values: [
            'Admin MPP',
            '198705122010011001',
            'admin@mpp.go.id',
            'Pengelola MPP',
            'Super Admin',
            'Shift Pagi',
          ],
        },
        {
          id: 'nadia-puspita',
          values: [
            'Nadia Puspita',
            '198806152014022002',
            'nadia.puspita@mpp.go.id',
            'Disdukcapil',
            'Admin OPD',
            'Shift Pagi',
          ],
        },
        ...counters.map((counter) => ({
          id: `operator-${counter.id}`,
          values: [
            counter.operator,
            operatorDetails[counter.id].nip,
            operatorDetails[counter.id].email,
            counterAgencies[counter.id],
            'Operator',
            operatorDetails[counter.id].shift,
          ],
        })),
      ]}
    />
  );
}
