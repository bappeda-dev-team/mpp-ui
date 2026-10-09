import MasterDataView from '@/components/admin/master-data-view';

export default function MasterRolePage() {
  return (
    <MasterDataView
      title="Master Role"
      description="Daftar role formal untuk pegawai yang mengoperasikan sistem MPP."
      columns={['Nama role']}
      rows={[
        {
          id: 'super-admin',
          values: ['Super Admin'],
        },
        {
          id: 'admin-opd',
          values: ['Admin OPD'],
        },
        {
          id: 'operator',
          values: ['Operator'],
        },
      ]}
    />
  );
}
