'use client';

import { ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
  type TooltipValueType,
} from 'recharts';

export type RatingSummaryMode = 'service' | 'agency';

type RatingSummaryChartProps = {
  mode: RatingSummaryMode;
  onModeChange: (mode: RatingSummaryMode) => void;
  onSelectionChange: (value: string) => void;
  options: string[];
  reviews: { rating: number }[];
  selection: string;
};

const ALL_SELECTION = 'all';

const ratingColors = {
  5: '#173e35',
  4: '#28665d',
  3: '#6f9e94',
  2: '#d19a45',
  1: '#b9584b',
} as const;

function RatingTooltip({
  active,
  payload,
}: TooltipContentProps<TooltipValueType, string | number>) {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload as
    | { name: string; value: number; fill: string }
    | undefined;

  if (!item) return null;

  return (
    <div className="relative z-50 rounded-xl border border-border bg-white px-3 py-2 text-sm shadow-[0_12px_32px_rgba(23,62,53,0.16)]">
      <span
        className="mr-2 inline-block size-2.5 rounded-full"
        style={{ backgroundColor: item.fill }}
        aria-hidden="true"
      />
      <span className="font-medium text-foreground">{item.name}</span>
      <span className="ml-3 font-mono font-semibold text-[#173e35] tabular-nums">
        {item.value.toLocaleString('id-ID')} review
      </span>
    </div>
  );
}

export default function RatingSummaryChart({
  mode,
  onModeChange,
  onSelectionChange,
  options,
  reviews,
  selection,
}: RatingSummaryChartProps) {
  const chartData = ([5, 4, 3, 2, 1] as const).map((stars) => ({
    stars,
    name: `${stars} bintang`,
    value: reviews.filter((review) => review.rating === stars).length,
    fill: ratingColors[stars],
  }));
  const totalReviews = reviews.length;
  const averageRating = totalReviews
    ? reviews.reduce((total, review) => total + review.rating, 0) / totalReviews
    : 0;
  const selectionLabel =
    selection === ALL_SELECTION
      ? mode === 'service'
        ? 'seluruh layanan'
        : 'seluruh IPP'
      : selection;

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white">
      <header className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.025em]">
            Rating kualitas pelayanan{' '}
            {mode === 'service' ? 'per layanan' : 'per IPP'}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Distribusi review 1 sampai 5 bintang untuk {selectionLabel}.
          </p>
        </div>

        <div className="flex flex-col gap-2 2xl:flex-row 2xl:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">
              Pilih {mode === 'service' ? 'layanan' : 'IPP'}
            </span>
            <select
              value={selection}
              onChange={(event) => onSelectionChange(event.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-border bg-[#f7f8fa] py-2 pr-10 pl-3 text-sm font-medium text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value={ALL_SELECTION}>
                {mode === 'service' ? 'Semua layanan' : 'Semua IPP'}
              </option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </label>

          <div
            role="tablist"
            aria-label="Kelompokkan rating berdasarkan"
            className="relative inline-flex w-fit rounded-lg bg-muted p-1"
          >
            {(
              [
                ['service', 'Per layanan'],
                ['agency', 'Per IPP'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => onModeChange(value)}
                className={`interactive relative isolate h-8 rounded-md px-3 text-xs font-semibold transition-colors ${
                  mode === value
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {mode === value ? (
                  <motion.div
                    layoutId="rating-summary-active-tab"
                    className="absolute inset-0 -z-10 rounded-md bg-[#173e35] shadow-sm"
                    transition={{
                      type: 'spring',
                      stiffness: 460,
                      damping: 38,
                    }}
                  />
                ) : null}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col justify-center gap-4 px-5 py-5 sm:px-6">
        <div
          className="relative mx-auto h-56 w-full max-w-sm"
          aria-label={`Diagram distribusi rating untuk ${selectionLabel}`}
        >
          {totalReviews ? (
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 360, height: 224 }}
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={64}
                  outerRadius={90}
                  paddingAngle={2}
                  cornerRadius={5}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <Tooltip
                  content={RatingTooltip}
                  wrapperStyle={{ zIndex: 40, pointerEvents: 'none' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center rounded-xl bg-muted/35 text-sm text-muted-foreground">
              Belum ada review
            </div>
          )}

          {totalReviews ? (
            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center text-center">
              <div>
                <p className="font-mono text-3xl font-semibold tracking-[-0.055em] text-[#173e35] tabular-nums">
                  {averageRating.toFixed(2).replace('.', ',')}
                </p>
                <p className="mt-1 text-sm font-medium text-muted-foreground">
                  rata-rata rating
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {totalReviews.toLocaleString('id-ID')} review
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          aria-label="Rincian jumlah review per bintang"
        >
          {chartData.map((item) => (
            <div
              key={item.stars}
              className="flex min-h-10 items-center justify-between gap-3 rounded-xl border border-border/70 bg-[#f7f8fa] px-3 py-2.5"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: item.fill }}
                  aria-hidden="true"
                />
                {item.name}
              </span>
              <span className="font-mono text-sm font-semibold text-[#173e35] tabular-nums">
                {item.value.toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
