import { notFound } from 'next/navigation';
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
  if (!initialServices.some((service) => service.id === kodeLayanan))
    notFound();

  return <ServiceReview serviceId={kodeLayanan} />;
}
