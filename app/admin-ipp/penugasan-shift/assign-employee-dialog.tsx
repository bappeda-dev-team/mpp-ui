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
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/admin/ui/native-select';
import type { PenugasanShift } from '@/services/penugasan.service';
import type { ShiftDay } from '@/services/shift-hari.service';
import { createPenugasanAction, getPenugasanEmployeesAction } from './actions';

const manualCounter = '__manual__';

export default function AssignEmployeeDialog({
  selectedDay,
  shift,
  counters,
}: {
  selectedDay: ShiftDay;
  shift: PenugasanShift;
  counters: { id: string; number: string }[];
}) {
  const [open, setOpen] = useState(false);
  const fieldId = useId();
  const [employees, setEmployees] = useState<{ id: string; nama: string }[]>(
    [],
  );
  const [employeeError, setEmployeeError] = useState('');
  const [error, setError] = useState('');
  const [counterId, setCounterId] = useState('');
  const [isLoading, startLoading] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const usesManualCounter =
    counters.length === 0 || counterId === manualCounter;

  function loadEmployees() {
    setEmployeeError('');
    setEmployees([]);
    startLoading(async () => {
      try {
        const result = await getPenugasanEmployeesAction();
        if (result.error) {
          setEmployeeError(result.error);
          return;
        }
        setEmployees(result.employees ?? []);
      } catch {
        setEmployeeError('Gagal memuat daftar pegawai.');
      }
    });
  }

  function openDialog() {
    setCounterId('');
    setError('');
    setOpen(true);
    if (!isLoading) loadEmployees();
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
          loketId: usesManualCounter ? form.get('loket-manual') : counterId,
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
                {employeeError ? (
                  <div className="space-y-2">
                    <p role="alert" className="text-sm text-destructive">
                      {employeeError}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={loadEmployees}
                    >
                      Muat ulang pegawai
                    </Button>
                  </div>
                ) : !isLoading && employees.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Belum ada pegawai untuk IPP ini.
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                {counters.length > 0 && (
                  <>
                    <Label htmlFor={`${fieldId}-counter`}>Loket</Label>
                    <NativeSelect
                      id={`${fieldId}-counter`}
                      className="w-full"
                      required
                      value={counterId}
                      onChange={(event) => setCounterId(event.target.value)}
                    >
                      <NativeSelectOption value="" disabled>
                        Pilih loket
                      </NativeSelectOption>
                      {counters.map((counter) => (
                        <NativeSelectOption key={counter.id} value={counter.id}>
                          Loket {counter.number}
                        </NativeSelectOption>
                      ))}
                      <NativeSelectOption value={manualCounter}>
                        Masukkan ID loket
                      </NativeSelectOption>
                    </NativeSelect>
                  </>
                )}
                {usesManualCounter && (
                  <div className="space-y-2">
                    <Label htmlFor={`${fieldId}-counter-id`}>ID loket</Label>
                    <Input
                      id={`${fieldId}-counter-id`}
                      name="loket-manual"
                      placeholder="Masukkan ID loket"
                      required
                    />
                  </div>
                )}
              </div>
            </div>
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
              disabled={isSaving || isLoading || employees.length === 0}
            >
              {isSaving ? 'Menyimpan…' : 'Simpan Penugasan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
