import ServiceTypeDetail from '@/app/super-admin/data-master/jenis-layanan/_components/service-type-detail';

export default async function ServiceTypeDetailPage({
  params,
}: {
  params: Promise<{ idJenisLayanan: string }>;
}) {
  const { idJenisLayanan } = await params;
  return (
    <ServiceTypeDetail serviceTypeId={idJenisLayanan} workspace="admin-ipp" />
  );
}
