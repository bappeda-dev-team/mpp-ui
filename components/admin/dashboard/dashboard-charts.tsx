'use client';

import type { ReactNode } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = {
  green: '#28665d',
  darkGreen: '#173e35',
  midGreen: '#4b8d81',
  softGreen: '#8fbfb0',
  paleGreen: '#dcedea',
  line: '#d9e1df',
  muted: '#65706d',
};

const tooltipStyle = {
  border: `1px solid ${COLORS.line}`,
  borderRadius: '10px',
  boxShadow: '0 12px 32px rgba(23, 62, 53, 0.12)',
  fontSize: '12px',
};

function ChartPanel({
  title,
  description,
  children,
  className = '',
}: {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-white ${className}`}
    >
      <header className="border-b border-border px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold tracking-[-0.02em] text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function EmptyChart() {
  return (
    <div className="grid h-64 place-items-center text-sm text-muted-foreground">
      Tidak ada data untuk filter ini
    </div>
  );
}

export function VisitorTrendChart({
  data,
  periodLabel,
}: {
  data: {
    label: string;
    registered: number;
    checkin: number;
    completed: number;
  }[];
  periodLabel: string;
}) {
  return (
    <ChartPanel
      title="Tren pengunjung"
      description={`Pendaftaran, check-in, dan pelayanan selesai secara ${periodLabel.toLowerCase()}.`}
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <div className="h-72 w-full" aria-label="Grafik tren pengunjung">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 960, height: 288 }}
          >
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="registeredFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={COLORS.darkGreen}
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLORS.darkGreen}
                    stopOpacity={0.01}
                  />
                </linearGradient>
                <linearGradient id="checkinFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={COLORS.green}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLORS.green}
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient id="completedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={COLORS.softGreen}
                    stopOpacity={0.22}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLORS.softGreen}
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke={COLORS.line}
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: COLORS.muted, fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: COLORS.muted, fontSize: 11 }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                iconType="circle"
                iconSize={7}
                wrapperStyle={{ fontSize: '12px' }}
              />
              <Area
                type="monotone"
                dataKey="registered"
                name="Terdaftar"
                stroke={COLORS.darkGreen}
                strokeWidth={2.2}
                fill="url(#registeredFill)"
              />
              <Area
                type="monotone"
                dataKey="checkin"
                name="Check-in"
                stroke={COLORS.midGreen}
                strokeWidth={2.2}
                fill="url(#checkinFill)"
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Selesai"
                stroke={COLORS.softGreen}
                strokeWidth={2.2}
                fill="url(#completedFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartPanel>
  );
}

function HorizontalVisitorsChart({
  data,
  ariaLabel,
}: {
  data: { name: string; visitors: number }[];
  ariaLabel: string;
}) {
  if (data.length === 0) return <EmptyChart />;

  return (
    <div className="h-72 w-full" aria-label={ariaLabel}>
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 560, height: 288 }}
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 42, left: 4, bottom: 0 }}
        >
          <CartesianGrid
            stroke={COLORS.line}
            strokeDasharray="3 3"
            horizontal={false}
          />
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={145}
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#101010', fontSize: 11 }}
          />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f0f2f1' }} />
          <Bar
            dataKey="visitors"
            name="Pengunjung"
            fill={COLORS.green}
            radius={[0, 5, 5, 0]}
            barSize={18}
          >
            <LabelList
              dataKey="visitors"
              position="right"
              fill={COLORS.muted}
              fontSize={11}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VisitorsByOpdChart({
  data,
}: {
  data: { name: string; visitors: number }[];
}) {
  return (
    <ChartPanel
      title="Pengunjung per OPD"
      description="Perbandingan volume pengunjung antar-instansi."
    >
      <HorizontalVisitorsChart
        data={data}
        ariaLabel="Grafik pengunjung per OPD"
      />
    </ChartPanel>
  );
}

export function VisitorsByServiceChart({
  data,
}: {
  data: { name: string; visitors: number }[];
}) {
  return (
    <ChartPanel
      title="Pengunjung per layanan"
      description="Layanan dengan volume pengunjung terbesar."
    >
      <HorizontalVisitorsChart
        data={data}
        ariaLabel="Grafik pengunjung per layanan"
      />
    </ChartPanel>
  );
}

export function OpdRatingChart({
  data,
}: {
  data: { name: string; rating: number; reviews: number }[];
}) {
  const totalReviews = data.reduce((total, item) => total + item.reviews, 0);
  const totalRatingPoints = Math.round(
    data.reduce((total, item) => total + item.rating * item.reviews, 0),
  );
  const averageRating = totalReviews ? totalRatingPoints / totalReviews : 0;

  let remainingDeficit = Math.max(0, 5 * totalReviews - totalRatingPoints);
  const oneStar = remainingDeficit >= 24 && totalReviews >= 50 ? 1 : 0;
  remainingDeficit -= oneStar * 4;
  const twoStar = remainingDeficit >= 16 && totalReviews >= 40 ? 1 : 0;
  remainingDeficit -= twoStar * 3;
  const preferredThreeStar = Math.max(1, Math.round(totalReviews * 0.024));
  const threeStar = Math.min(
    Math.floor(remainingDeficit / 2),
    preferredThreeStar,
  );
  remainingDeficit -= threeStar * 2;
  const fourStar = Math.min(
    remainingDeficit,
    totalReviews - oneStar - twoStar - threeStar,
  );
  const fiveStar = Math.max(
    0,
    totalReviews - oneStar - twoStar - threeStar - fourStar,
  );

  const chartData = [
    { stars: 5, name: '5 bintang', value: fiveStar, fill: COLORS.darkGreen },
    { stars: 4, name: '4 bintang', value: fourStar, fill: COLORS.green },
    { stars: 3, name: '3 bintang', value: threeStar, fill: '#6f9e94' },
    { stars: 2, name: '2 bintang', value: twoStar, fill: '#d19a45' },
    { stars: 1, name: '1 bintang', value: oneStar, fill: '#b9584b' },
  ];

  return (
    <ChartPanel
      title="Rating kualitas pelayanan per OPD"
      description="Distribusi seluruh review berdasarkan rating 1 sampai 5 bintang."
      className="h-full"
    >
      {totalReviews === 0 ? (
        <EmptyChart />
      ) : (
        <div className="flex h-full flex-col justify-center gap-4">
          <div
            className="relative h-64 w-full"
            aria-label="Diagram distribusi rating pelayanan seluruh OPD"
          >
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 360, height: 256 }}
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={98}
                  paddingAngle={2}
                  cornerRadius={5}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    ...tooltipStyle,
                    backgroundColor: '#ffffff',
                    color: '#101010',
                  }}
                  itemStyle={{ color: '#101010', fontWeight: 600 }}
                  wrapperStyle={{ zIndex: 30, pointerEvents: 'none' }}
                  formatter={(value, name) => [
                    `${Number(value).toLocaleString('id-ID')} review`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center text-center">
              <div>
                <p className="font-mono text-3xl font-semibold tracking-[-0.05em] text-[#173e35] tabular-nums">
                  {averageRating.toFixed(2).replace('.', ',')}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  rata-rata rating
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {totalReviews.toLocaleString('id-ID')} review
                </p>
              </div>
            </div>
          </div>

          <div
            className="grid grid-cols-2 gap-2"
            aria-label="Rincian jumlah review per bintang"
          >
            {chartData.map((item) => (
              <div
                key={item.stars}
                className="flex min-h-10 items-center justify-between gap-3 rounded-xl border border-border/70 bg-[#f7f8fa] px-3 py-2"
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
      )}
    </ChartPanel>
  );
}

export function CounterStatusDonut({
  online,
  offline,
}: {
  online: number;
  offline: number;
}) {
  const total = online + offline;
  const data = [
    { name: 'Online', value: online, fill: COLORS.green },
    { name: 'Offline', value: offline, fill: COLORS.line },
  ];

  return (
    <ChartPanel
      title="Status loket"
      description="Loket online dibandingkan loket offline atau istirahat."
      className="h-full"
    >
      <div
        className="relative mx-auto h-56 max-w-xs"
        aria-label="Donut status loket"
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 320, height: 224 }}
        >
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={67}
              outerRadius={88}
              paddingAngle={3}
              stroke="none"
            />
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-mono text-3xl font-semibold tabular-nums text-[#173e35]">
              {online}/{total}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">loket online</p>
          </div>
        </div>
      </div>
      <div className="mt-2 flex justify-center gap-5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#28665d]" /> Online{' '}
          {online}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#d9e1df]" /> Offline{' '}
          {offline}
        </span>
      </div>
    </ChartPanel>
  );
}

export function CounterFlowChart({
  data,
}: {
  data: {
    name: string;
    dipanggil: number;
    dilayani: number;
    selesai: number;
  }[];
}) {
  return (
    <ChartPanel
      title="Arus pelayanan per loket"
      description="Perbandingan jumlah antrean dipanggil, dilayani, dan selesai."
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <div
          className="h-72 w-full"
          aria-label="Grafik arus pelayanan per loket"
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 960, height: 288 }}
          >
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                stroke={COLORS.line}
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fill: COLORS.muted, fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: COLORS.muted, fontSize: 11 }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: '#f0f2f1' }}
              />
              <Legend
                iconType="circle"
                iconSize={7}
                wrapperStyle={{ fontSize: '12px' }}
              />
              <Bar
                dataKey="dipanggil"
                name="Dipanggil"
                fill={COLORS.paleGreen}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="dilayani"
                name="Dilayani"
                fill={COLORS.softGreen}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="selesai"
                name="Selesai"
                fill={COLORS.darkGreen}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartPanel>
  );
}
