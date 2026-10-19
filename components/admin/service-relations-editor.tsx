'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import { Textarea } from '@/components/admin/ui/textarea';
import type { ServiceStandard, ServiceSchedule } from '@/lib/service-catalog';

export type StandardDraft = Omit<ServiceStandard, 'serviceId'>;
export type ScheduleDraft = Omit<ServiceSchedule, 'serviceId'>;

export function newStandardDraft(order: number): StandardDraft {
  return {
    id: `STD-${crypto.randomUUID()}`,
    procedure: '',
    duration: 0,
    order,
    requirements: '',
  };
}

export function newScheduleDraft(): ScheduleDraft {
  return { id: `JDL-${crypto.randomUUID()}`, days: '', hours: '' };
}

const addClass =
  'interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-white px-3 text-xs font-semibold text-primary';

export default function ServiceRelationsEditor({
  standards,
  schedules,
  onStandardsChange,
  onSchedulesChange,
}: {
  standards: StandardDraft[];
  schedules: ScheduleDraft[];
  onStandardsChange: (value: StandardDraft[]) => void;
  onSchedulesChange: (value: ScheduleDraft[]) => void;
}) {
  function updateStandard(id: string, changes: Partial<StandardDraft>) {
    onStandardsChange(
      standards.map((item) =>
        item.id === id ? { ...item, ...changes } : item,
      ),
    );
  }

  function updateSchedule(id: string, changes: Partial<ScheduleDraft>) {
    onSchedulesChange(
      schedules.map((item) =>
        item.id === id ? { ...item, ...changes } : item,
      ),
    );
  }

  return (
    <div className="space-y-7 pb-5">
      <fieldset className="space-y-4 border-t border-border pt-4">
        <legend className="px-1 text-base font-semibold">
          Standar layanan
        </legend>
        <p className="text-sm text-muted-foreground">
          Atur tahapan pelayanan, durasi, dan persyaratan pemohon.
        </p>
        {standards.map((item, index) => (
          <div key={item.id} className="space-y-3 border-b border-border pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Tahap {index + 1}</h3>
              <button
                type="button"
                disabled={standards.length <= 1}
                aria-label={`Hapus tahap ${index + 1}`}
                onClick={() =>
                  onStandardsChange(
                    standards
                      .filter((row) => row.id !== item.id)
                      .map((row, rowIndex) => ({
                        ...row,
                        order: rowIndex + 1,
                      })),
                  )
                }
                className="interactive inline-flex h-8 items-center gap-1 text-xs text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={13} aria-hidden="true" /> Hapus
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-procedure`}>
                  Prosedur tahap {index + 1}
                </Label>
                <Input
                  id={`${item.id}-procedure`}
                  required
                  value={item.procedure}
                  onChange={(event) =>
                    updateStandard(item.id, { procedure: event.target.value })
                  }
                  placeholder="Contoh: Pemeriksaan berkas"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-duration`}>Durasi (menit)</Label>
                <Input
                  id={`${item.id}-duration`}
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={item.duration || ''}
                  onChange={(event) =>
                    updateStandard(item.id, {
                      duration: Number(event.target.value),
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${item.id}-requirements`}>
                Persyaratan tahap {index + 1}
              </Label>
              <Textarea
                id={`${item.id}-requirements`}
                required
                value={item.requirements}
                onChange={(event) =>
                  updateStandard(item.id, { requirements: event.target.value })
                }
                placeholder={'Surat pengantar RT/RW\nFotokopi Kartu Keluarga'}
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onStandardsChange([
              ...standards,
              newStandardDraft(standards.length + 1),
            ])
          }
          className={addClass}
        >
          <Plus size={13} aria-hidden="true" /> Tambah Tahap
        </button>
      </fieldset>

      <fieldset className="space-y-4 border-t border-border pt-4">
        <legend className="px-1 text-base font-semibold">Jadwal layanan</legend>
        <p className="text-sm text-muted-foreground">
          Satu layanan dapat memiliki beberapa jadwal pelayanan.
        </p>
        {schedules.map((item, index) => (
          <div key={item.id} className="space-y-3 border-b border-border pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Jadwal {index + 1}</h3>
              <button
                type="button"
                disabled={schedules.length <= 1}
                aria-label={`Hapus jadwal ${index + 1}`}
                onClick={() =>
                  onSchedulesChange(
                    schedules.filter((row) => row.id !== item.id),
                  )
                }
                className="interactive inline-flex h-8 items-center gap-1 text-xs text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={13} aria-hidden="true" /> Hapus
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-days`}>
                  Hari jadwal {index + 1}
                </Label>
                <Input
                  id={`${item.id}-days`}
                  required
                  value={item.days}
                  onChange={(event) =>
                    updateSchedule(item.id, { days: event.target.value })
                  }
                  placeholder="Contoh: Senin–Jumat"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-hours`}>
                  Jam jadwal {index + 1}
                </Label>
                <Input
                  id={`${item.id}-hours`}
                  required
                  value={item.hours}
                  onChange={(event) =>
                    updateSchedule(item.id, { hours: event.target.value })
                  }
                  placeholder="09.00 - 12.00"
                />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onSchedulesChange([...schedules, newScheduleDraft()])}
          className={addClass}
        >
          <Plus size={13} aria-hidden="true" /> Tambah Jadwal
        </button>
      </fieldset>
    </div>
  );
}
