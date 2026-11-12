import ServiceTypeDetail from '../_components/service-type-detail';

export default async function ServiceTypeDetailPage({
  params,
}: {
  params: Promise<{ idJenisLayanan: string }>;
}) {
  const { idJenisLayanan } = await params;
  return (
    <ServiceTypeDetail serviceTypeId={idJenisLayanan} workspace="super-admin" />
  );
}
