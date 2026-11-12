'use client';

import { CalendarRange, RotateCcw } from 'lucide-react';
import type {
  DashboardCounter,
  DashboardOpd,
  DashboardPeriod,
  DashboardQueueStatus,
  DashboardService,
} from '@/lib/dashboard-data';
import { dashboardQueueStatuses } from '@/lib/dashboard-data';

type DashboardFiltersProps = {
  period: DashboardPeriod;
  opdId: string;
  serviceId: string;
  counterId: string;
  status: DashboardQueueStatus | '';
  opds: DashboardOpd[];
  services: DashboardService[];
  counters: DashboardCounter[];
  onPeriodChange: (period: DashboardPeriod) => void;
  onOpdChange: (opdId: string) => void;
  onServiceChange: (serviceId: string) => void;
  onCounterChange: (counterId: string) => void;
  onStatusChange: (status: DashboardQueueStatus | '') => void;
  onReset: () => void;
};

function FilterField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-36 flex-1 flex-col gap-1.5 xl:min-w-0">
      <span className="text-[11px] font-semibold text-muted-foreground">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-foreground outline-none transition-colors focus:border-[#28665d] focus:ring-2 focus:ring-[#28665d]/15"
      >
        {children}
      </select>
    </label>
  );
}

export default function DashboardFilters({
  period,
  opdId,
  serviceId,
  counterId,
  status,
  opds,
  services,
  counters,
  onPeriodChange,
  onOpdChange,
  onServiceChange,
  onCounterChange,
  onStatusChange,
  onReset,
}: DashboardFiltersProps) {
  return (
    <section
      aria-label="Filter dashboard"
      className="rounded-xl border border-border bg-white p-4"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-[#173e35]">
        <CalendarRange size={17} aria-hidden="true" />
        Filter data dashboard
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-3 xl:grid xl:grid-cols-[0.85fr_1.1fr_1.35fr_0.9fr_1fr_auto]">
        <FilterField
          label="Periode"
          value={period}
          onChange={(value) => onPeriodChange(value as DashboardPeriod)}
        >
          <option value="daily">Harian</option>
          <option value="weekly">Mingguan</option>
          <option value="monthly">Bulanan</option>
        </FilterField>
        <FilterField label="IPP" value={opdId} onChange={onOpdChange}>
          <option value="">Semua IPP</option>
          {opds.map((opd) => (
            <option key={opd.id} value={opd.id}>
              {opd.name}
            </option>
          ))}
        </FilterField>
        <FilterField
          label="Layanan"
          value={serviceId}
          onChange={onServiceChange}
        >
          <option value="">Semua layanan</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </FilterField>
        <FilterField label="Loket" value={counterId} onChange={onCounterChange}>
          <option value="">Semua loket</option>
          {counters.map((counter) => (
            <option key={counter.id} value={counter.id}>
              {counter.label}
            </option>
          ))}
        </FilterField>
        <FilterField
          label="Status antrean"
          value={status}
          onChange={(value) =>
            onStatusChange(value as DashboardQueueStatus | '')
          }
        >
          <option value="">Semua status</option>
          {dashboardQueueStatuses.map((queueStatus) => (
            <option key={queueStatus} value={queueStatus}>
              {queueStatus}
            </option>
          ))}
        </FilterField>
        <button
          type="button"
          onClick={onReset}
          className="interactive grid size-10 place-items-center rounded-lg border border-border bg-white text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Reset filter"
          title="Reset filter"
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </section>
  );
}
