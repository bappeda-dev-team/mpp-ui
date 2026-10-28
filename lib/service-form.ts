import type {
  ServiceRecord,
  ServiceSchedule,
  ServiceStandard,
} from './service-catalog.ts';
import { procedureText } from './standard-procedure.ts';

type ServiceForm = Omit<ServiceRecord, 'id'> & {
  standards: Omit<ServiceStandard, 'serviceId'>[];
  schedules: Omit<ServiceSchedule, 'serviceId'>[];
};

function minutes(value: string): number | null {
  if (!/^([01]\d|2[0-3])\.[0-5]\d$/.test(value)) return null;
  const [hour, minute] = value.split('.').map(Number);
  return hour * 60 + minute;
}

export function validateServiceForm(draft: ServiceForm): string | null {
  if (!draft.serviceName.trim() || !draft.description.trim())
    return 'Isi nama dan deskripsi layanan.';
  if (!Number.isInteger(draft.quota) || draft.quota < 1)
    return 'Kuota harus berupa bilangan bulat positif.';
  if (!Number.isInteger(draft.estimatedDuration) || draft.estimatedDuration < 1)
    return 'Estimasi durasi harus berupa bilangan bulat positif.';
  const opensAt = minutes(draft.opensAt);
  const closesAt = minutes(draft.closesAt);
  if (opensAt === null || closesAt === null || opensAt >= closesAt)
    return 'Jam aktif harus lebih awal daripada jam tutup.';
  if (draft.standards.length !== 1 || !draft.schedules.length)
    return 'Isi satu standar layanan dan minimal satu jadwal.';
  if (!procedureText(draft.standards[0].procedure))
    return 'Isi standar prosedur layanan.';
  if (
    draft.schedules.some((item) => {
      const match = item.hours.match(
        /^\s*([0-2]\d\.[0-5]\d)\s*[-–]\s*([0-2]\d\.[0-5]\d)\s*$/,
      );
      if (!item.days.trim() || !match) return true;
      const start = minutes(match[1]);
      const end = minutes(match[2]);
      return start === null || end === null || start >= end;
    })
  )
    return 'Isi hari dan rentang jam jadwal yang valid, misalnya 08.00 - 12.00.';
  return null;
}
