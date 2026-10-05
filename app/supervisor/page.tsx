import { redirect } from 'next/navigation';

export default async function SupervisorRedirect({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const query = await searchParams;
  const scenario = Array.isArray(query.scenario)
    ? query.scenario[0]
    : query.scenario;

  redirect(
    scenario
      ? `/admin-opd?scenario=${encodeURIComponent(scenario)}`
      : '/admin-opd',
  );
}
