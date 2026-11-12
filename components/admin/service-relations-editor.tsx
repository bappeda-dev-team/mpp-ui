'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/admin/ui/input';
import StandardProcedureEditor from '@/components/admin/standard-procedure-editor';
import { emptyProcedure } from '@/lib/standard-procedure';
import { Label } from '@/components/admin/ui/label';
import type { ServiceStandard, ServiceSchedule } from '@/lib/service-catalog';

export type StandardDraft = Omit<ServiceStandard, 'serviceId'>;
export type ScheduleDraft = Omit<ServiceSchedule, 'serviceId'>;

export function newStandardDraft(): StandardDraft {
  return { id: `STD-${crypto.randomUUID()}`, procedure: emptyProcedure };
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
  variant = 'default',
}: {
  standards: StandardDraft[];
  schedules: ScheduleDraft[];
  onStandardsChange: (value: StandardDraft[]) => void;
  onSchedulesChange: (value: ScheduleDraft[]) => void;
  variant?: 'default' | 'numbered';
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

  const numbered = variant === 'numbered';

  return (
    <div className={numbered ? 'mt-7 space-y-7' : 'space-y-7 pb-5'}>
      <fieldset
        className={
          numbered
            ? 'space-y-5 border-t border-border pt-7'
            : 'space-y-4 border-t border-border pt-4'
        }
      >
        <legend
          className={numbered ? 'w-full' : 'px-1 text-base font-semibold'}
        >
          {numbered ? (
            <span className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
              >
                2
              </span>
              <span>
                <span className="block font-semibold leading-7">
                  Standar layanan
                </span>
                <span className="block text-sm leading-5 font-normal text-muted-foreground">
                  Tulis prosedur dan persyaratan yang harus dipenuhi pemohon.
                </span>
              </span>
            </span>
          ) : (
            'Standar layanan'
          )}
        </legend>
        {!numbered && (
          <p className="text-sm text-muted-foreground">
            Satu standar prosedur untuk layanan ini. Tebalkan judul prosedur,
            kemudian tulis persyaratannya sebagai poin-poin.
          </p>
        )}
        {standards[0] && (
          <div className="space-y-1.5">
            <Label>Standar prosedur</Label>
            <StandardProcedureEditor
              key={standards[0].id}
              value={standards[0].procedure}
              onChange={(procedure) =>
                updateStandard(standards[0].id, { procedure })
              }
            />
          </div>
        )}
      </fieldset>

      <fieldset
        className={
          numbered
            ? 'space-y-5 border-t border-border pt-7'
            : 'space-y-4 border-t border-border pt-4'
        }
      >
        <legend
          className={numbered ? 'w-full' : 'px-1 text-base font-semibold'}
        >
          {numbered ? (
            <span className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
              >
                3
              </span>
              <span>
                <span className="block font-semibold leading-7">
                  Jadwal layanan
                </span>
                <span className="block text-sm leading-5 font-normal text-muted-foreground">
                  Tambahkan satu atau beberapa jadwal pelayanan.
                </span>
              </span>
            </span>
          ) : (
            'Jadwal layanan'
          )}
        </legend>
        {!numbered && (
          <p className="text-sm text-muted-foreground">
            Satu layanan dapat memiliki beberapa jadwal pelayanan.
          </p>
        )}
        {schedules.map((item, index) => (
          <div
            key={item.id}
            className={
              numbered
                ? 'space-y-4 rounded-lg border border-border bg-[#f7faf8] p-4'
                : 'space-y-3 border-b border-border pb-4'
            }
          >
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
                  className={numbered ? 'h-10 bg-white px-3' : undefined}
                  value={item.days}
                  onChange={(event) =>
                    updateSchedule(item.id, { days: event.target.value })
                  }
                  placeholder="Contoh: Senin - Jumat"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-hours`}>
                  Jam jadwal {index + 1}
                </Label>
                <Input
                  id={`${item.id}-hours`}
                  required
                  className={
                    numbered ? 'h-10 bg-white px-3 tabular' : undefined
                  }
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
          className={
            numbered
              ? `${addClass} h-9 border-primary/25 bg-primary/5 px-3.5 hover:bg-primary/10`
              : addClass
          }
        >
          <Plus size={13} aria-hidden="true" /> Tambah Jadwal
        </button>
      </fieldset>
    </div>
  );
}
