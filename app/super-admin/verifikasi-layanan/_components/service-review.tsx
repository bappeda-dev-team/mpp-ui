'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ClipboardList,
  Clock3,
  FileText,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useServiceTypes } from '@/hooks/use-service-types';
import { masterOpds } from '@/lib/service-types';
import {
  initialServiceSchedules,
  initialServiceStandards,
} from '@/lib/service-catalog';
import { useVerificationQueue } from './verification-queue-provider';

const listHref = '/super-admin/verifikasi-layanan';

export default function ServiceReview({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const { serviceTypes } = useServiceTypes();
  const { pendingServices, decideService } = useVerificationQueue();
  const service = pendingServices.find((item) => item.id === serviceId);

  if (!service) {
    return (
      <div className="space-y-6">
        <Link
          href={listHref}
          className="interactive inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Kembali ke verifikasi
          layanan
        </Link>
        <div className="rounded-xl border border-border bg-white p-8">
          <h1 className="text-2xl font-semibold">Pengajuan tidak tersedia</h1>
          <p className="mt-2 text-sm text-[#34453f]">
            Layanan ini sudah diproses atau tidak ada dalam daftar verifikasi.
          </p>
        </div>
      </div>
    );
  }

  const serviceType = serviceTypes.find(
    (item) => item.id === service.serviceTypeId,
  );
  const agency =
    masterOpds.find((item) => item.id === serviceType?.opdId)?.name ?? '—';
  const standards = initialServiceStandards
    .filter((item) => item.serviceId === service.id)
    .sort((a, b) => a.order - b.order);
  const schedules = initialServiceSchedules.filter(
    (item) => item.serviceId === service.id,
  );
  const { id: serviceCode, serviceName } = service;

  function decide(result: 'approved' | 'rejected') {
    decideService(serviceCode);
    router.replace(listHref);

    const description = `${serviceName} telah ${result === 'approved' ? 'disetujui' : 'ditolak'}.`;
    if (result === 'approved') {
      toast.success('Layanan disetujui', { description });
    } else {
      toast.error('Layanan ditolak', { description });
    }
  }

  return (
    <div className="space-y-7 pb-8">
      <header>
        <Link
          href={listHref}
          className="interactive inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Kembali ke verifikasi
          layanan
        </Link>
        <p className="mt-6 text-xs font-bold tracking-[0.14em] text-[#285a4c] uppercase">
          Pengajuan layanan · {service.id}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">
          {service.serviceName}
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-[#34453f]">
          Baca rincian layanan, standar, dan jadwal sebelum memberikan
          keputusan.
        </p>
      </header>

      <section
        className="overflow-hidden rounded-xl border border-[#cbdad4] bg-white"
        aria-labelledby="service-details-heading"
      >
        <div className="border-b border-[#cbdad4] bg-[#e5f1eb] px-5 py-4">
          <h2
            id="service-details-heading"
            className="flex items-center gap-2.5 text-base font-bold text-[#173e35]"
          >
            <FileText size={19} aria-hidden="true" /> Informasi layanan
          </h2>
        </div>
        <div className="space-y-6 p-5 sm:p-6">
          <div className="rounded-lg border border-[#cbdad4] px-4 py-4">
            <h3 className="text-xs font-bold tracking-[0.08em] text-[#285a4c] uppercase">
              Deskripsi
            </h3>
            <p className="mt-2 max-w-3xl text-base font-medium leading-7 text-[#172e27]">
              {service.description}
            </p>
          </div>
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [
                'Jenis layanan',
                serviceType?.name ?? 'Jenis layanan tidak tersedia',
              ],
              ['OPD', agency],
              ['Kuota', `${service.quota} pemohon`],
              ['Jam aktif', service.opensAt],
              ['Jam tutup', service.closesAt],
              ['Estimasi durasi', `${service.estimatedDuration} menit`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-semibold text-[#40534b]">
                  {label}
                </dt>
                <dd className="mt-1 text-base font-semibold text-[#152820]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-xl border border-[#cbdad4] bg-white"
        aria-labelledby="service-standards-heading"
      >
        <div className="border-b border-[#cbdad4] px-5 py-4">
          <h2
            id="service-standards-heading"
            className="flex items-center gap-2.5 text-base font-bold text-[#173e35]"
          >
            <ClipboardList size={19} aria-hidden="true" /> Standar layanan
          </h2>
          <p className="mt-1 text-sm text-[#40534b]">
            Prosedur, durasi, dan persyaratan setiap tahap.
          </p>
        </div>
        {standards.length === 0 ? (
          <div className="px-5 py-6 sm:px-6">
            <div className="flex items-start gap-3 rounded-lg border border-[#e7d29e] bg-[#fff9e9] px-4 py-4 text-[#574415]">
              <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">
                  Standar layanan belum tersedia
                </p>
                <p className="mt-1 text-sm leading-6">
                  Data prosedur, durasi, dan persyaratan belum tersedia untuk
                  pengajuan ini.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <ol className="divide-y divide-border">
            {standards.map((standard) => (
              <li
                key={standard.id}
                className="grid gap-4 px-5 py-5 sm:grid-cols-[2rem_minmax(0,1fr)] sm:px-6"
              >
                <span
                  className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                  aria-label={`Tahap ${standard.order}`}
                >
                  {standard.order}
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-semibold">{standard.procedure}</h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5f1eb] px-2.5 py-1 text-xs font-bold text-[#245748]">
                      <Clock3 size={13} aria-hidden="true" />{' '}
                      {standard.duration} menit
                    </span>
                  </div>
                  <p className="mt-3 text-xs font-bold text-[#40534b]">
                    Persyaratan
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[15px] leading-7 text-[#23372f]">
                    {standard.requirements}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section
        className="overflow-hidden rounded-xl border border-[#cbdad4] bg-white"
        aria-labelledby="service-schedule-heading"
      >
        <div className="border-b border-[#cbdad4] px-5 py-4">
          <h2
            id="service-schedule-heading"
            className="flex items-center gap-2.5 text-base font-bold text-[#173e35]"
          >
            <CalendarDays size={19} aria-hidden="true" /> Jadwal layanan
          </h2>
          <p className="mt-1 text-sm text-[#40534b]">
            Hari dan jam pelayanan yang diajukan.
          </p>
        </div>
        {schedules.length === 0 ? (
          <div className="px-5 py-6 sm:px-6">
            <div className="flex items-start gap-3 rounded-lg border border-[#e7d29e] bg-[#fff9e9] px-4 py-4 text-[#574415]">
              <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="text-sm font-semibold leading-6">
                Jadwal layanan belum tersedia untuk pengajuan ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-110 text-left text-[15px]">
              <thead className="bg-[#e5f1eb] text-sm font-bold text-[#214a3e]">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Hari
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Jam mulai
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Jam selesai
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {schedules.map((schedule) => {
                  const [startsAt, endsAt] = schedule.hours.split(' - ');
                  return (
                    <tr key={schedule.id}>
                      <td className="px-5 py-4 font-semibold text-[#172e27]">
                        {schedule.days}
                      </td>
                      <td className="px-5 py-4 font-mono font-medium text-[#172e27]">
                        {startsAt}
                      </td>
                      <td className="px-5 py-4 font-mono font-medium text-[#172e27]">
                        {endsAt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section
        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#b9d3c7] bg-[#e5f1eb] p-5 sm:p-6"
        aria-labelledby="service-decision-heading"
      >
        <div>
          <h2
            id="service-decision-heading"
            className="flex items-center gap-2.5 font-bold text-[#173e35]"
          >
            <ShieldCheck size={19} aria-hidden="true" /> Keputusan verifikasi
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#40534b]">
            Setelah meninjau seluruh informasi, setujui atau tolak pengajuan
            ini.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => decide('rejected')}
            className="interactive inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <X size={16} aria-hidden="true" /> Tolak
          </button>
          <button
            type="button"
            onClick={() => decide('approved')}
            className="interactive inline-flex h-9 items-center gap-2 rounded-md border border-primary bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Check size={16} aria-hidden="true" /> Setujui
          </button>
        </div>
      </section>
    </div>
  );
}
