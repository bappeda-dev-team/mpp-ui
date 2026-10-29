import { initialServices } from '@/lib/service-catalog';
import ServiceReview from '../_components/service-review';

export function generateStaticParams() {
  return initialServices.map((service) => ({ kodeLayanan: service.id }));
}

export default async function ServiceReviewPage({
  params,
}: {
  params: Promise<{ kodeLayanan: string }>;
}) {
  const { kodeLayanan } = await params;
  return <ServiceReview serviceId={kodeLayanan} />;
}
