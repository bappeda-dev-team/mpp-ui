import {
  CheckCircle2,
  Clock3,
  MonitorCheck,
  type LucideIcon,
} from 'lucide-react';

type DashboardSummary = {
  averageWait: number;
  activeCounters: number;
  totalCounters: number;
  completed: number;
};

type KpiItem = {
  label: string;
  value: string;
  suffix?: string;
  note: string;
  icon: LucideIcon;
};

export default function DashboardKpiGrid({
  summary,
}: {
  summary: DashboardSummary;
}) {
  const items: KpiItem[] = [
    {
      label: 'Rata-rata waktu tunggu',
      value: String(summary.averageWait),
      suffix: 'menit',
      note: 'Dihitung dari check-in sampai pelayanan dimulai',
      icon: Clock3,
    },
    {
      label: 'Loket aktif',
      value: `${summary.activeCounters}/${summary.totalCounters}`,
      note: `${Math.max(0, summary.totalCounters - summary.activeCounters)} loket tidak aktif atau istirahat`,
      icon: MonitorCheck,
    },
    {
      label: 'Selesai dilayani',
      value: summary.completed.toLocaleString('id-ID'),
      note: 'Antrean dengan waktu pelayanan selesai',
      icon: CheckCircle2,
    },
  ];

  return (
    <section
      className="grid gap-3 md:grid-cols-3"
      aria-label="Kinerja pelayanan"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.label}
            className="relative overflow-hidden rounded-xl border border-border bg-white p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="max-w-[18ch] text-sm font-medium leading-5 text-muted-foreground">
                {item.label}
              </p>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#dcedea] text-[#28665d]">
                <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-5 font-mono text-3xl font-semibold tracking-[-0.045em] text-foreground tabular-nums">
              {item.value}
              {item.suffix && (
                <span className="ml-1.5 font-sans text-xs font-semibold tracking-normal text-muted-foreground">
                  {item.suffix}
                </span>
              )}
            </p>
            <p className="mt-3 text-xs text-muted-foreground">{item.note}</p>
          </article>
        );
      })}
    </section>
  );
}
