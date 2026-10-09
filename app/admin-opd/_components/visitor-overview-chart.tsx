'use client';

import { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { motion } from 'motion/react';
import {
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardOpds } from '@/lib/dashboard-data';
import { Button } from '@/components/admin/ui/button';
import { Calendar } from '@/components/admin/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/admin/ui/popover';

type VisitorView = 'daily' | 'weekly' | 'monthly';

type VisitorDatum = {
  key: string;
  name: string;
  visitors: number;
};

const DAY_IN_MS = 86_400_000;
const DEFAULT_END_DATE = '2026-10-09';
const DEFAULT_START_DATE = '2026-10-03';
const BASE_DAILY_VISITORS = dashboardOpds.reduce(
  (total, opd) => total + opd.visitors,
  0,
);
type DatePreset = {
  label: string;
  range: (reference: Date) => { from: Date; to: Date };
};

const datePresets: DatePreset[] = [
  {
    label: 'Hari ini',
    range: (reference) => ({ from: reference, to: reference }),
  },
  {
    label: 'Kemarin',
    range: (reference) => ({
      from: subDays(reference, 1),
      to: subDays(reference, 1),
    }),
  },
  {
    label: 'Minggu ini',
    range: (reference) => ({
      from: startOfWeek(reference, { weekStartsOn: 1 }),
      to: reference,
    }),
  },
  {
    label: '7 hari terakhir',
    range: (reference) => ({ from: subDays(reference, 6), to: reference }),
  },
  {
    label: '28 hari terakhir',
    range: (reference) => ({ from: subDays(reference, 27), to: reference }),
  },
  {
    label: 'Bulan ini',
    range: (reference) => ({
      from: startOfMonth(reference),
      to: reference,
    }),
  },
  {
    label: 'Bulan lalu',
    range: (reference) => {
      const previousMonth = subMonths(reference, 1);
      return {
        from: startOfMonth(previousMonth),
        to: endOfMonth(previousMonth),
      };
    },
  },
  {
    label: 'Tahun ini',
    range: (reference) => ({
      from: startOfYear(reference),
      to: reference,
    }),
  },
];

function parseIsoDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

function toIsoDate(date: Date) {
  return format(date, 'yyyy-MM-dd');
}

function compactLabel(value: string) {
  return value.length > 18 ? `${value.slice(0, 17)}…` : value;
}

function getDailyVisitors(timestamp: number) {
  const date = new Date(timestamp);
  const dayIndex = Math.floor(timestamp / DAY_IN_MS);
  const weekdayFactors = [0.42, 1.04, 1.12, 1.08, 1, 0.86, 0.58];
  const weekdayFactor = weekdayFactors[date.getUTCDay()];
  const dailyVariation = ((dayIndex * 13) % 19) - 9;

  return Math.max(
    1,
    Math.round(BASE_DAILY_VISITORS * weekdayFactor + dailyVariation),
  );
}

function getDailyData(startDate: string, endDate: string): VisitorDatum[] {
  const startTimestamp = parseIsoDate(startDate);
  const endTimestamp = parseIsoDate(endDate);
  const data: VisitorDatum[] = [];

  for (
    let timestamp = startTimestamp;
    timestamp <= endTimestamp;
    timestamp += DAY_IN_MS
  ) {
    const date = new Date(timestamp);

    data.push({
      key: toIsoDate(date),
      name: format(date, 'dd MMM', { locale: id }),
      visitors: getDailyVisitors(timestamp),
    });
  }

  return data;
}

function getWeekTimestamp(timestamp: number) {
  const day = new Date(timestamp).getUTCDay();
  const daysSinceMonday = (day + 6) % 7;

  return timestamp - daysSinceMonday * DAY_IN_MS;
}

function getWeeklyData(startDate: string, endDate: string): VisitorDatum[] {
  const weeklyData = new Map<number, number>();

  for (
    let timestamp = parseIsoDate(startDate);
    timestamp <= parseIsoDate(endDate);
    timestamp += DAY_IN_MS
  ) {
    const weekTimestamp = getWeekTimestamp(timestamp);
    weeklyData.set(
      weekTimestamp,
      (weeklyData.get(weekTimestamp) ?? 0) + getDailyVisitors(timestamp),
    );
  }

  return Array.from(weeklyData, ([timestamp, visitors]) => {
    const from = new Date(timestamp);
    const to = new Date(timestamp + 6 * DAY_IN_MS);

    return {
      key: toIsoDate(from),
      name: `${format(from, 'dd MMM', { locale: id })}–${format(to, 'dd MMM', { locale: id })}`,
      visitors,
    };
  });
}

function getMonthlyData(startDate: string, endDate: string): VisitorDatum[] {
  const monthlyData = new Map<string, number>();

  for (
    let timestamp = parseIsoDate(startDate);
    timestamp <= parseIsoDate(endDate);
    timestamp += DAY_IN_MS
  ) {
    const date = new Date(timestamp);
    const monthKey = format(date, 'yyyy-MM');
    monthlyData.set(
      monthKey,
      (monthlyData.get(monthKey) ?? 0) + getDailyVisitors(timestamp),
    );
  }

  return Array.from(monthlyData, ([monthKey, visitors]) => ({
    key: monthKey,
    name: format(parseISO(`${monthKey}-01`), 'MMM yyyy', { locale: id }),
    visitors,
  }));
}

function formatDateRange(startDate: string, endDate: string) {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  const sameYear = format(start, 'yyyy') === format(end, 'yyyy');

  return sameYear
    ? `${format(start, 'dd MMM', { locale: id })} - ${format(end, 'dd MMM yyyy', { locale: id })}`
    : `${format(start, 'dd MMM yyyy', { locale: id })} - ${format(end, 'dd MMM yyyy', { locale: id })}`;
}

export default function VisitorOverviewChart() {
  const [view, setView] = useState<VisitorView>('daily');
  const [endDate, setEndDate] = useState(DEFAULT_END_DATE);
  const [startDate, setStartDate] = useState(DEFAULT_START_DATE);
  const [calendarMonth, setCalendarMonth] = useState(() =>
    parseISO(DEFAULT_END_DATE),
  );

  const chartData = useMemo(() => {
    if (view === 'weekly') return getWeeklyData(startDate, endDate);
    if (view === 'monthly') return getMonthlyData(startDate, endDate);

    return getDailyData(startDate, endDate);
  }, [endDate, startDate, view]);

  const totalVisitors = chartData.reduce(
    (total, item) => total + item.visitors,
    0,
  );

  function selectPreset(preset: DatePreset) {
    const range = preset.range(parseISO(DEFAULT_END_DATE));
    setStartDate(toIsoDate(range.from));
    setEndDate(toIsoDate(range.to));
    setCalendarMonth(range.to);
  }

  const activePreset = datePresets.find((preset) => {
    const range = preset.range(parseISO(DEFAULT_END_DATE));
    return (
      toIsoDate(range.from) === startDate && toIsoDate(range.to) === endDate
    );
  })?.label;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-white">
      <header className="border-b border-border px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="shrink-0">
            <p className="font-mono text-3xl font-semibold tracking-[-0.045em] text-foreground tabular-nums sm:text-4xl">
              {totalVisitors.toLocaleString('id-ID')}
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Total pengunjung
            </p>
          </div>

          <Popover>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  aria-label="Pilih rentang tanggal statistik"
                  className="h-10 min-w-0 justify-start rounded-xl bg-[#f7f8fa] px-3 font-normal shadow-none"
                />
              }
            >
              <CalendarDays
                className="size-4 text-[#28665d]"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold whitespace-nowrap tabular-nums">
                {formatDateRange(startDate, endDate)}
              </span>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={8}
              className="w-[calc(100vw-2rem)] max-w-137 rounded-2xl p-0 shadow-[0_18px_48px_rgba(23,62,53,0.16)]"
            >
              <div className="flex flex-col sm:flex-row">
                <div
                  className="grid grid-cols-2 gap-1 border-b border-border p-3 sm:w-44 sm:shrink-0 sm:grid-cols-1 sm:border-r sm:border-b-0"
                  aria-label="Pilihan rentang tanggal cepat"
                >
                  {datePresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={activePreset === preset.label}
                      onClick={() => selectPreset(preset)}
                      className={`interactive min-h-9 rounded-lg px-3 py-2 text-left text-xs font-medium sm:text-sm ${
                        activePreset === preset.label
                          ? 'bg-[#173e35] text-white shadow-sm'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex min-w-0 flex-1 items-center justify-center p-2 sm:p-3">
                  <Calendar
                    mode="range"
                    locale={id}
                    month={calendarMonth}
                    onMonthChange={setCalendarMonth}
                    selected={{
                      from: parseISO(startDate),
                      to: parseISO(endDate),
                    }}
                    onSelect={(range) => {
                      if (!range?.from) return;
                      const nextEnd = range.to ?? range.from;
                      setStartDate(toIsoDate(range.from));
                      setEndDate(toIsoDate(nextEnd));
                    }}
                    className="[--cell-size:--spacing(9)] sm:[--cell-size:--spacing(10)]"
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <div
            role="tablist"
            aria-label="Tampilkan statistik berdasarkan"
            className="relative inline-flex w-fit rounded-lg bg-muted p-1"
          >
            {(
              [
                ['daily', 'Harian'],
                ['weekly', 'Mingguan'],
                ['monthly', 'Bulanan'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={view === value}
                onClick={() => setView(value)}
                className={`interactive relative isolate h-8 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  view === value
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {view === value ? (
                  <motion.div
                    layoutId="visitor-view-active-tab"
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

      <div className="px-3 pt-6 pb-3 sm:px-5">
        <div
          className="overflow-x-auto overscroll-x-contain pb-2 [scrollbar-color:#8fbfb0_#f0f2f1] [scrollbar-width:thin]"
          aria-label={`Geser horizontal grafik pengunjung ${view === 'daily' ? 'harian' : view === 'weekly' ? 'mingguan' : 'bulanan'}`}
        >
          <div
            className="h-95"
            style={{
              minWidth: `${Math.max(
                560,
                chartData.length *
                  (view === 'daily' ? 78 : view === 'weekly' ? 126 : 104),
              )}px`,
            }}
          >
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 960, height: 380 }}
            >
              <BarChart
                data={chartData}
                margin={{ top: 28, right: 16, left: -10, bottom: 30 }}
              >
                <CartesianGrid
                  stroke="#d9e1df"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={0}
                  textAnchor="middle"
                  height={48}
                  tick={{ fill: '#65706d', fontSize: 10 }}
                  tickFormatter={compactLabel}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#65706d', fontSize: 11 }}
                  width={52}
                />
                <Tooltip
                  cursor={{ fill: '#edf3ef' }}
                  contentStyle={{
                    border: '1px solid #d9e1df',
                    borderRadius: '10px',
                    boxShadow: '0 12px 32px rgba(23, 62, 53, 0.12)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [
                    Number(value).toLocaleString('id-ID'),
                    'Pengunjung',
                  ]}
                />
                <Bar
                  dataKey="visitors"
                  name="Pengunjung"
                  fill="#173e35"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={52}
                >
                  <LabelList
                    dataKey="visitors"
                    position="top"
                    fill="#65706d"
                    fontSize={11}
                    formatter={(value) =>
                      typeof value === 'number'
                        ? value.toLocaleString('id-ID')
                        : String(value)
                    }
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
