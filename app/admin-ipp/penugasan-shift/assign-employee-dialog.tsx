'use client';

import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/admin/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/admin/ui/dialog';
import { Label } from '@/components/admin/ui/label';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/admin/ui/native-select';
import type { Loket } from '@/services/loket.service';
import type { PenugasanShift } from '@/services/penugasan.service';
import type { ShiftDay } from '@/services/shift-hari.service';
import { createPenugasanAction, getPenugasanOptionsAction } from './actions';

export default function AssignEmployeeDialog({
  selectedDay,
  shift,
}: {
  selectedDay: ShiftDay;
  shift: PenugasanShift;
}) {
  const [open, setOpen] = useState(false);
  const fieldId = useId();
  const [options, setOptions] = useState<{
    employees: { id: string; nama: string }[];
    lokets: Loket[];
  } | null>(null);
  const [optionsError, setOptionsError] = useState('');
  const [error, setError] = useState('');
  const [isLoading, startLoading] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const employees = options?.employees ?? [];
  const lokets = options?.lokets ?? [];

  function loadOptions() {
    setOptionsError('');
    setOptions(null);
    startLoading(async () => {
      try {
        const result = await getPenugasanOptionsAction();
        if (result.error !== undefined) {
          setOptionsError(result.error);
          return;
        }
        setOptions(result);
      } catch {
        setOptionsError('Gagal memuat daftar pegawai dan loket.');
      }
    });
  }

  function openDialog() {
    setError('');
    setOpen(true);
    if (!isLoading) loadOptions();
  }

  function saveAssignment(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = new FormData(event.currentTarget);
    setError('');
    startSaving(async () => {
      try {
        const result = await createPenugasanAction({
          pegawaiId: form.get('pegawai'),
          loketId: form.get('loket'),
          shiftId: shift.id,
          shiftDayId: selectedDay.id,
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        setOpen(false);
        toast.success('Penugasan berhasil ditambahkan.');
      } catch {
        setError('Gagal menambah penugasan. Silakan coba lagi.');
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) openDialog();
        else if (!isSaving) setOpen(false);
      }}
    >
      <DialogTrigger
        render={
          <Button
            size="sm"
            aria-label={`Tugaskan Pegawai ke shift ${shift.nama}`}
          />
        }
      >
        <UserPlus aria-hidden="true" /> Tugaskan Pegawai
      </DialogTrigger>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
        showCloseButton={!isSaving}
      >
        <form onSubmit={saveAssignment} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Tugaskan Pegawai</DialogTitle>
            <DialogDescription>
              {shift.nama} · {shift.jamMulai}–{shift.jamSelesai}
            </DialogDescription>
          </DialogHeader>
          <fieldset disabled={isSaving} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`${fieldId}-employee`}>Pegawai</Label>
                <NativeSelect
                  id={`${fieldId}-employee`}
                  className="w-full"
                  name="pegawai"
                  defaultValue=""
                  required
                  disabled={isLoading || employees.length === 0}
                >
                  <NativeSelectOption value="" disabled>
                    {isLoading ? 'Memuat pegawai…' : 'Pilih pegawai'}
                  </NativeSelectOption>
                  {employees.map((employee) => (
                    <NativeSelectOption key={employee.id} value={employee.id}>
                      {employee.nama}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                {options && employees.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Belum ada pegawai untuk IPP ini.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${fieldId}-counter`}>Loket</Label>
                <NativeSelect
                  id={`${fieldId}-counter`}
                  className="w-full"
                  name="loket"
                  defaultValue=""
                  required
                  disabled={isLoading || lokets.length === 0}
                >
                  <NativeSelectOption value="" disabled>
                    {isLoading ? 'Memuat loket…' : 'Pilih loket'}
                  </NativeSelectOption>
                  {lokets.map((loket) => (
                    <NativeSelectOption
                      key={loket.loketId}
                      value={loket.loketId}
                    >
                      Loket {loket.nomorLoket} · {loket.kodeGerai}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                {options && lokets.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Belum ada loket terdaftar.
                  </p>
                )}
              </div>
            </div>
            {optionsError && (
              <div className="space-y-2">
                <p role="alert" className="text-sm text-destructive">
                  {optionsError}
                </p>
                <Button type="button" variant="outline" onClick={loadOptions}>
                  Muat ulang pilihan
                </Button>
              </div>
            )}
            <dl className="space-y-2">
              <dt className="text-sm font-medium">Hari penugasan</dt>
              <dd className="inline-flex rounded-lg border bg-white px-3 py-2">
                {selectedDay.hari}
              </dd>
            </dl>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                isSaving ||
                isLoading ||
                employees.length === 0 ||
                lokets.length === 0
              }
            >
              {isSaving ? 'Menyimpan…' : 'Simpan Penugasan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
