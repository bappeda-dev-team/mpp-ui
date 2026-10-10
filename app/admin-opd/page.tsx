import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  Clock3,
  Gauge,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getScenarioCounters, getScenarioData } from '@/lib/mpp-data';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import CounterFlowChart from '@/app/admin-opd/_components/counter-flow-chart';
import DashboardRatingSummary from '@/app/admin-opd/_components/dashboard-rating-summary';
import VisitorOverviewChart from '@/app/admin-opd/_components/visitor-overview-chart';

export default async function AdminOpdPage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const query = await searchParams;
  const scenario = getScenarioData(query.scenario);
  const counters = getScenarioCounters(scenario.id);
  const waitingCount = scenario.serviceQueues
    .slice(0, 2)
    .reduce((total, count) => total + count, 0);
  const activeCounters = counters.filter(
    (counter) =>
      counter.status !== 'Gangguan' && counter.status !== 'Istirahat',
  );
  const activeCounterCount = activeCounters.length;
  const averageWait = Math.round(
    activeCounters.reduce((total, counter) => total + counter.wait, 0) /
      Math.max(activeCounters.length, 1),
  );
  const metrics = [
    {
      label: 'Antrean aktif',
      value: String(waitingCount),
      note: `${activeCounterCount} loket sedang melayani`,
    },
    {
      label: 'Waktu tunggu',
      value: String(averageWait),
      suffix: 'mnt',
      note: 'rata-rata layanan OPD',
    },
    {
      label: 'Loket aktif',
      value: `${activeCounterCount}/${counters.length}`,
      note: `${counters.length - activeCounterCount} loket tidak melayani`,
    },
    {
      label: 'SLA terpenuhi',
      value: String(scenario.totals.sla),
      suffix: '%',
      note: 'Target harian 90%',
    },
  ];
  return (
    <div className="text-zinc-950">
      <section
        id="ringkasan"
        className="scroll-mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
      >
        <div>
          <h1 className="mt-3 max-w-[24ch] text-4xl font-semibold leading-[1.02] tracking-tighter sm:text-5xl">
            Selamat datang,{' '}
            <span className="text-primary">{CURRENT_ADMIN_OPD.adminName}</span>
          </h1>
          <p className="mt-3 text-sm font-medium leading-6 text-zinc-500">
            Operasional instansi hari ini
          </p>
        </div>
        <button
          type="button"
          className="interactive inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
        >
          <CalendarDays className="size-4" /> 9 Okt 2026{' '}
          <ChevronDown className="size-3.5" />
        </button>
      </section>

      <section
        className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Ringkasan operasional OPD"
      >
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="relative min-h-44 overflow-hidden rounded-2xl border border-white/15 bg-[#123f35] p-5 text-white shadow-[0_14px_32px_rgba(16,70,57,0.15)]"
            style={{
              backgroundImage:
                'radial-gradient(ellipse at 52% 126%, rgba(104, 190, 128, 0.72) 0%, rgba(40, 102, 93, 0.22) 48%, transparent 70%), linear-gradient(158deg, #0d2823 0%, #173e35 30%, var(--primary) 74%, #3f806c 100%)',
            }}
          >
            <span
              className="pointer-events-none absolute inset-0 opacity-[0.11] [background-image:radial-gradient(rgba(255,255,255,0.9)_0.7px,transparent_0.8px)] [background-size:9px_9px]"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute -right-10 -bottom-16 size-36 rounded-full border border-white/10"
              aria-hidden="true"
            />

            <div className="relative flex h-full flex-col">
              <p className="text-sm font-medium text-white/75">
                {metric.label}
              </p>
              <p className="mt-5 font-mono text-4xl font-semibold tracking-[-0.055em] text-white tabular-nums">
                {metric.value}
                {'suffix' in metric ? (
                  <span className="ml-1 text-sm font-medium tracking-normal text-white/65">
                    {metric.suffix}
                  </span>
                ) : null}
              </p>
              <p className="mt-auto pt-3 text-xs text-white/70">
                {metric.note}
              </p>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-5 grid items-stretch gap-7 xl:grid-cols-[minmax(0,1.65fr)_minmax(20rem,0.78fr)]">
        <VisitorOverviewChart />
        <DashboardRatingSummary />
      </div>

      <section
        id="layanan"
        className="mt-5 grid scroll-mt-6 gap-5 xl:grid-cols-[minmax(0,1fr)_390px]"
      >
        <CounterFlowChart
          counters={counters.map(({ id, label }) => ({ id, label }))}
          hourlyLoad={scenario.hourlyLoad}
          isBusy={scenario.id === 'busy'}
        />

        <article className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-5">
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.02em]">
                Beban per layanan
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Waktu tunggu dan antrean
              </p>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-700">
              <Gauge className="size-5" />
            </span>
          </div>
          <div className="space-y-5 p-5">
            {scenario.serviceLoad.map((service) => (
              <div key={service.name}>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="min-w-0 truncate font-medium text-zinc-700">
                    {service.name}
                  </span>
                  <span className="tabular shrink-0 text-xs text-zinc-500">
                    {service.wait} mnt · {service.queue} antrean
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-orange-500"
                    style={{ width: `${service.load}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section
        id="loket"
        className="mt-5 scroll-mt-6 overflow-hidden rounded-3xl border border-zinc-200 bg-white"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em]">
              Loket & shift
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Status loket, operator, dan antrean aktif
            </p>
          </div>
          <span
            className={`inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${scenario.system.tone === 'danger' ? 'bg-red-50 text-red-700' : scenario.system.tone === 'warning' ? 'bg-amber-50 text-amber-700' : 'bg-zinc-100 text-zinc-600'}`}
          >
            <AlertTriangle className="size-3.5" /> {scenario.system.detail}
          </span>
        </div>
        <div className="grid gap-px bg-zinc-200 sm:grid-cols-2 xl:grid-cols-3">
          {counters.map((counter) => (
            <article
              key={counter.id}
              className="bg-white p-5 transition-colors hover:bg-zinc-50"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600">
                  {counter.zone}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium ${counter.status === 'Gangguan' ? 'text-red-700' : counter.status === 'Istirahat' || counter.status === 'Pendampingan' ? 'text-amber-700' : 'text-emerald-700'}`}
                >
                  <span
                    className={`size-2 rounded-full ${counter.status === 'Gangguan' ? 'bg-red-500' : counter.status === 'Istirahat' || counter.status === 'Pendampingan' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  />{' '}
                  {counter.status}
                </span>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-semibold">{counter.label}</h3>
                  <p className="mt-1 truncate text-sm text-zinc-500">
                    {counter.service}
                  </p>
                </div>
                <strong className="tabular text-2xl font-semibold tracking-[-0.04em]">
                  {counter.ticket}
                </strong>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5" /> {counter.operator}
                </span>
                <span className="tabular flex items-center gap-1.5">
                  <Clock3 className="size-3.5" /> {counter.wait} mnt
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="mt-6 flex items-center justify-between border-t border-zinc-200 pt-5 text-xs text-zinc-500">
        <span>Terakhir diperbarui {scenario.updatedAt}</span>
        <span
          className={`inline-flex items-center gap-1.5 ${scenario.system.tone === 'danger' ? 'text-red-700' : 'text-emerald-700'}`}
        >
          <TrendingUp className="size-3.5" />{' '}
          {scenario.system.tone === 'danger'
            ? 'Sinkronisasi sebagian'
            : 'Semua data tersinkron'}
        </span>
      </footer>
    </div>
  );
}
