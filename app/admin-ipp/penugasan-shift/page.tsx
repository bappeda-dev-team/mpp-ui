import { getPenugasanShifts } from '@/services/penugasan.service';
import { getShiftDays } from '@/services/shift-hari.service';
import PenugasanShiftView from './penugasan-shift-view';

export default async function PenugasanShiftPage() {
  const [days, shifts] = await Promise.allSettled([
    getShiftDays(),
    getPenugasanShifts(),
  ]);

  return (
    <PenugasanShiftView
      days={days.status === 'fulfilled' ? days.value : []}
      dayError={
        days.status === 'rejected'
          ? days.reason instanceof Error
            ? days.reason.message
            : 'Gagal memuat daftar hari.'
          : undefined
      }
      shifts={shifts.status === 'fulfilled' ? shifts.value : []}
      shiftError={
        shifts.status === 'rejected'
          ? shifts.reason instanceof Error
            ? shifts.reason.message
            : 'Gagal memuat daftar shift.'
          : undefined
      }
    />
  );
}
