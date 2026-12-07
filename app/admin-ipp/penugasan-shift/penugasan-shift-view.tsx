'use client';

import { useState, useTransition, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Plus,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import Pagination from '@/components/pagination';
import {
  Badge,
  EmptyState,
  Th,
  ThNumber,
  Td,
  TdNumber,
} from '@/components/table-primitives';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/admin/ui/dialog';
import { Button } from '@/components/admin/ui/button';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/admin/ui/native-select';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import type { PenugasanShift } from '@/services/penugasan.service';
import type { ShiftDay } from '@/services/shift-hari.service';
import { getShiftDayNames, SHIFT_DAY_NAMES } from '@/types/shift-hari.type';
import { createShiftDayAction } from './actions';
import AddShiftDialog from './add-shift-dialog';
import AssignEmployeeDialog from './assign-employee-dialog';

function shiftHours(shift: PenugasanShift) {
  return `${shift.jamMulai.replace(':', '.')}–${shift.jamSelesai.replace(':', '.')}`;
}

function LoadError({ message }: { message: string }) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  return (
    <div className="space-y-3 rounded-xl border border-table-nav-border bg-white px-5 py-6 text-sm">
      <p role="alert" className="text-destructive">
        {message}
      </p>
      <Button
        variant="outline"
        disabled={isRefreshing}
        onClick={() => startRefresh(() => router.refresh())}
      >
        {isRefreshing ? 'Memuat…' : 'Coba lagi'}
      </Button>
    </div>
  );
}

export default function PenugasanShiftView({
  days,
  dayError,
  shifts,
  shiftError,
}: {
  days: ShiftDay[];
  dayError?: string;
  shifts: PenugasanShift[];
  shiftError?: string;
}) {
  const [selectedDayId, setSelectedDayId] = useState('');
  const [dayDialogOpen, setDayDialogOpen] = useState(false);
  const [newDay, setNewDay] = useState('');
  const [createError, setCreateError] = useState('');
  const [isSaving, startSaving] = useTransition();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const scheduledShifts = shifts.map((shift) => ({
    shift,
    days: getShiftDayNames(shift.hari),
  }));
  const schedule = days.map((day) => {
    const [name] = getShiftDayNames(day.hari);
    return {
      ...day,
      shifts: name
        ? scheduledShifts
            .filter((item) => item.days.includes(name))
            .map((item) => item.shift)
        : [],
    };
  });
  const registeredDays = getShiftDayNames(
    days.map((day) => day.hari).join(','),
  );
  const availableDays = SHIFT_DAY_NAMES.filter(
    (name) => !registeredDays.includes(name),
  );
  const counters = new Map<string, string>();
  for (const shift of shifts) {
    for (const { loketId, nomorLoket } of shift.pegawai) {
      if (loketId && nomorLoket) counters.set(loketId, nomorLoket);
    }
  }
  const counterOptions = Array.from(counters, ([id, number]) => ({
    id,
    number,
  }));
  const selectedDay = schedule.find((day) => day.id === selectedDayId);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredShifts = (selectedDay?.shifts ?? []).filter((shift) => {
    if (!normalizedQuery) return true;
    const fields = [
      shift.id,
      shift.nama,
      shiftHours(shift),
      shift.jamMulai,
      shift.jamSelesai,
      ...shift.pegawai.flatMap(({ pegawaiId, nama, nomorLoket }) => [
        pegawaiId,
        nama,
        nomorLoket ? `Loket ${nomorLoket}` : '',
      ]),
    ];
    return fields.some((field) =>
      field.toLowerCase().includes(normalizedQuery),
    );
  });
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filteredShifts.length / pageSize)),
  );
  const visibleShifts = filteredShifts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function openDay(id: string) {
    setSelectedDayId(id);
    setQuery('');
    setPage(1);
  }

  function addDay(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || !availableDays.some((day) => day === newDay)) return;

    setCreateError('');
    startSaving(async () => {
      try {
        const result = await createShiftDayAction(newDay);
        if (result.error) {
          setCreateError(result.error);
          return;
        }
        setDayDialogOpen(false);
        toast.success(`Hari ${newDay} berhasil ditambahkan.`);
      } catch {
        setCreateError('Gagal menambah hari. Silakan coba lagi.');
      }
    });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {selectedDay && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => openDay('')}
              className="mb-2 bg-white hover:bg-white"
            >
              <ArrowLeft aria-hidden="true" /> Kembali ke daftar hari
            </Button>
          )}
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            {selectedDay?.hari ?? 'Penugasan Shift'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {selectedDay
              ? 'Daftar shift dan penempatan pegawai.'
              : 'Pilih hari untuk melihat shift dan penempatan pegawai.'}
          </p>
        </div>
        {selectedDay ? (
          <AddShiftDialog
            key={selectedDay.id}
            dayId={selectedDay.id}
            dayName={selectedDay.hari}
          />
        ) : (
          <Button
            size="lg"
            disabled={Boolean(dayError) || availableDays.length === 0}
            onClick={() => {
              setNewDay('');
              setCreateError('');
              setDayDialogOpen(true);
            }}
          >
            <Plus aria-hidden="true" /> Tambah Hari
          </Button>
        )}
      </header>

      {dayError ? (
        <LoadError message={dayError} />
      ) : selectedDay ? (
        shiftError ? (
          <LoadError message={shiftError} />
        ) : (
          <section
            className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
            aria-label="Daftar shift dan penempatan pegawai"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-[#f7f8fa] px-4 py-3">
              <div className="relative w-full sm:max-w-md">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  aria-label="Cari shift, pegawai, atau loket"
                  placeholder="Cari shift, pegawai, atau loket"
                  value={query}
                  className="h-9 bg-white pl-9"
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <span
                className="text-xs text-muted-foreground"
                aria-live="polite"
              >
                {filteredShifts.length} shift
              </span>
            </div>
            <Table className="min-w-220">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <ThNumber>No.</ThNumber>
                  <Th>Nama shift</Th>
                  <Th>Jam kerja</Th>
                  <Th>Status</Th>
                  <Th>Pegawai dan loket</Th>
                  <Th className="text-center">Jumlah pegawai</Th>
                  <Th>Aksi</Th>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleShifts.length === 0 && <EmptyState colSpan={7} />}
                {visibleShifts.map((shift, index) => (
                  <TableRow key={shift.id}>
                    <TdNumber>
                      {(currentPage - 1) * pageSize + index + 1}
                    </TdNumber>
                    <Td className="min-w-40 font-medium">{shift.nama}</Td>
                    <Td mono>{shiftHours(shift)}</Td>
                    <Td>
                      <Badge>{shift.aktif ? 'Aktif' : 'Nonaktif'}</Badge>
                    </Td>
                    <Td className="min-w-56">
                      {shift.pegawai.length === 0 ? (
                        <span className="text-muted-foreground">
                          Belum ada pegawai
                        </span>
                      ) : (
                        <ul className="space-y-2">
                          {shift.pegawai.map((pegawai) => (
                            <li key={pegawai.id}>
                              <span className="block font-medium">
                                {pegawai.nama || pegawai.pegawaiId}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {pegawai.nomorLoket
                                  ? `Loket ${pegawai.nomorLoket}`
                                  : 'Loket belum ditentukan'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Td>
                    <Td className="text-center">
                      <Badge>{shift.pegawai.length} pegawai</Badge>
                    </Td>
                    <Td>
                      <AssignEmployeeDialog
                        key={selectedDay.id}
                        selectedDay={selectedDay}
                        shift={shift}
                        counters={counterOptions}
                      />
                    </Td>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination
              page={currentPage}
              pageSize={pageSize}
              total={filteredShifts.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </section>
        )
      ) : schedule.length === 0 ? (
        <p className="rounded-xl border border-table-nav-border bg-white px-5 py-6 text-sm text-muted-foreground">
          Belum ada hari untuk penugasan shift.
        </p>
      ) : (
        <ul
          aria-label="Jadwal per hari"
          className="divide-y overflow-hidden rounded-xl border border-table-nav-border bg-white"
        >
          {schedule.map((day) => (
            <li key={day.id}>
              <button
                type="button"
                onClick={() => openDay(day.id)}
                className="interactive flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:gap-4 sm:px-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <CalendarDays size={19} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold sm:text-base">
                  {day.hari}
                </span>
                {!shiftError && (
                  <span className="shrink-0 text-xs text-muted-foreground sm:text-sm">
                    {day.shifts.length} shift
                  </span>
                )}
                <ChevronRight
                  size={16}
                  className="shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={dayDialogOpen}
        onOpenChange={(open) => {
          if (!isSaving) setDayDialogOpen(open);
        }}
      >
        <DialogContent showCloseButton={!isSaving}>
          <form onSubmit={addDay} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Tambah Hari</DialogTitle>
              <DialogDescription>
                Pilih hari untuk penugasan shift.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="shift-day">Hari</Label>
              <NativeSelect
                id="shift-day"
                className="w-full"
                required
                disabled={isSaving}
                value={newDay}
                aria-describedby={createError ? 'shift-day-error' : undefined}
                onChange={(event) => {
                  setNewDay(event.target.value);
                  setCreateError('');
                }}
              >
                <NativeSelectOption value="" disabled>
                  Pilih hari
                </NativeSelectOption>
                {availableDays.map((day) => (
                  <NativeSelectOption key={day} value={day}>
                    {day}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              {createError && (
                <p
                  id="shift-day-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {createError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => setDayDialogOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={
                  isSaving || !availableDays.some((day) => day === newDay)
                }
              >
                {isSaving ? 'Menyimpan…' : 'Tambah Hari'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
