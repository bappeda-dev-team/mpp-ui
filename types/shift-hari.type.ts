export const SHIFT_DAY_NAMES = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
] as const;

export type ShiftDayName = (typeof SHIFT_DAY_NAMES)[number];

export function getShiftDayNames(value: string) {
  const names = value.split(',').map((name) => name.trim().toLowerCase());
  return SHIFT_DAY_NAMES.filter((name) => names.includes(name.toLowerCase()));
}
