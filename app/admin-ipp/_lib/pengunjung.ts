import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import visitorData from './pengunjung.json';

export type VisitorView = 'daily' | 'weekly' | 'monthly';

export type VisitorDatum = {
  key: string;
  name: string;
  visitors: number;
};

export type VisitorRange = {
  startDate: string;
  endDate: string;
};

const DAY_IN_MS = 86_400_000;

export const visitorReferenceDate = visitorData.referenceDate;

export const visitorDateBounds = {
  startDate: visitorData.daily[0]?.date ?? visitorData.referenceDate,
  endDate:
    visitorData.daily[visitorData.daily.length - 1]?.date ??
    visitorData.referenceDate,
};

export function getDefaultVisitorRange(view: VisitorView): VisitorRange {
  return visitorData.defaultRanges[view];
}

function parseIsoDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

function getWeekTimestamp(date: string) {
  const timestamp = parseIsoDate(date);
  const day = new Date(timestamp).getUTCDay();
  const daysSinceMonday = (day + 6) % 7;

  return timestamp - daysSinceMonday * DAY_IN_MS;
}

function formatIsoDate(timestamp: number) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function getFilteredDailyData(startDate: string, endDate: string) {
  return visitorData.daily.filter(
    (item) => item.date >= startDate && item.date <= endDate,
  );
}

function getDailyData(startDate: string, endDate: string): VisitorDatum[] {
  return getFilteredDailyData(startDate, endDate).map((item) => ({
    key: item.date,
    name: format(new Date(parseIsoDate(item.date)), 'dd MMM', { locale: id }),
    visitors: item.visitors,
  }));
}

function getWeeklyData(startDate: string, endDate: string): VisitorDatum[] {
  const weeklyData = new Map<number, number>();

  getFilteredDailyData(startDate, endDate).forEach((item) => {
    const weekTimestamp = getWeekTimestamp(item.date);
    weeklyData.set(
      weekTimestamp,
      (weeklyData.get(weekTimestamp) ?? 0) + item.visitors,
    );
  });

  return Array.from(weeklyData, ([timestamp, visitors]) => {
    const from = new Date(timestamp);
    const to = new Date(timestamp + 6 * DAY_IN_MS);

    return {
      key: formatIsoDate(timestamp),
      name: `${format(from, 'dd MMM', { locale: id })}–${format(to, 'dd MMM', { locale: id })}`,
      visitors,
    };
  });
}

function getMonthlyData(startDate: string, endDate: string): VisitorDatum[] {
  const monthlyData = new Map<string, number>();

  getFilteredDailyData(startDate, endDate).forEach((item) => {
    const monthKey = item.date.slice(0, 7);
    monthlyData.set(monthKey, (monthlyData.get(monthKey) ?? 0) + item.visitors);
  });

  return Array.from(monthlyData, ([monthKey, visitors]) => ({
    key: monthKey,
    name: format(new Date(parseIsoDate(`${monthKey}-01`)), 'MMM yyyy', {
      locale: id,
    }),
    visitors,
  }));
}

export function getVisitorData(
  startDate: string,
  endDate: string,
  view: VisitorView,
) {
  if (view === 'weekly') return getWeeklyData(startDate, endDate);
  if (view === 'monthly') return getMonthlyData(startDate, endDate);

  return getDailyData(startDate, endDate);
}
