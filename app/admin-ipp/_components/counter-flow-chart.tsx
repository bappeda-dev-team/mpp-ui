'use client';

import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronDown } from 'lucide-react';

type CounterOption = {
  id: string;
  label: string;
};

type CounterFlowChartProps = {
  counters: readonly CounterOption[];
  hourlyLoad: readonly number[];
  isBusy: boolean;
};

const ALL_COUNTERS = 'all';
const counterLoadFactors = [0.82, 0.94, 0.73, 1.08, 0.66, 0.88];
const counterTrends = [-6, 4, -2, 9, -5, 3];

export default function CounterFlowChart({
  counters,
  hourlyLoad,
  isBusy,
}: CounterFlowChartProps) {
  const [selectedCounterId, setSelectedCounterId] = useState(ALL_COUNTERS);
  const selectedCounterIndex = counters.findIndex(
    (counter) => counter.id === selectedCounterId,
  );
  const selectedCounter = counters[selectedCounterIndex];

  const chartData = useMemo(() => {
    if (selectedCounterIndex < 0) return hourlyLoad;

    const factor =
      counterLoadFactors[selectedCounterIndex % counterLoadFactors.length];

    return hourlyLoad.map((value, hourIndex) => {
      const hourlyVariation =
        0.92 + ((hourIndex + selectedCounterIndex) % 3) * 0.04;

      return Math.max(
        8,
        Math.min(100, Math.round(value * factor * hourlyVariation)),
      );
    });
  }, [hourlyLoad, selectedCounterIndex]);

  const trend =
    selectedCounterIndex < 0
      ? isBusy
        ? 41
        : -8
      : counterTrends[selectedCounterIndex % counterTrends.length];
  const isTrendUp = trend > 0;
  const TrendIcon = isTrendUp ? ArrowUpRight : ArrowDownRight;
  const comparisonLabel =
    selectedCounterIndex < 0 && isBusy
      ? '41% di atas pola normal'
      : `${Math.abs(trend)}% ${isTrendUp ? 'di atas' : 'lebih rendah dari'} kemarin`;

  return (
    <article className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em]">
            Arus pelayanan
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Pengunjung {selectedCounter?.label ?? 'seluruh loket'} per jam
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-40">
            <span className="sr-only">Pilih loket yang ditampilkan</span>
            <select
              value={selectedCounterId}
              onChange={(event) => setSelectedCounterId(event.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-9 pl-3 text-xs font-semibold text-zinc-700 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value={ALL_COUNTERS}>Semua loket</option>
              {counters.map((counter) => (
                <option key={counter.id} value={counter.id}>
                  {counter.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
          </label>

          <span
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-medium ${isTrendUp ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}
          >
            <TrendIcon className="size-3.5" aria-hidden="true" />
            {comparisonLabel}
          </span>
        </div>
      </div>

      <div className="mt-8 flex h-52 items-end gap-2 sm:gap-4">
        {chartData.map((value, index) => (
          <div
            key={`${selectedCounterId}-${index}`}
            className="flex h-full flex-1 flex-col justify-end gap-2"
          >
            <div className="group relative flex-1 overflow-hidden rounded-lg bg-zinc-100">
              <div
                className="absolute inset-x-0 bottom-0 rounded-lg bg-zinc-950 transition-[height,background-color] duration-300 group-hover:bg-orange-500"
                style={{ height: `${value}%` }}
              />
            </div>
            <span className="tabular text-center text-[10px] text-zinc-400">
              {7 + index}.00
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}
