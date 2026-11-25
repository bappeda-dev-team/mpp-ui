'use client';

import { useState, type SubmitEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/admin/ui/alert-dialog';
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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/admin/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/admin/ui/popover';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import { initialCounters } from '../_lib/loket';

const employeeOptions = [
  { id: 'PGW-003', name: 'Sinta Rahma', role: 'Petugas loket' },
  { id: 'PGW-004', name: 'Raka Aditya', role: 'Petugas verifikasi' },
  { id: 'PGW-006', name: 'Maya Putri', role: 'Petugas loket' },
  { id: 'PGW-021', name: 'Ardi Pratama', role: 'Petugas layanan' },
  { id: 'PGW-022', name: 'Nabila Ayu', role: 'Petugas administrasi' },
];

const counterOptions = initialCounters.filter(
  (counter) => counter.agency === CURRENT_ADMIN_OPD.name,
);

type Placement = { employeeId: string; counterId: string };
const emptyShift = { name: '', startsAt: '', endsAt: '' };
type Shift = typeof emptyShift & { id: string; placements: Placement[] };
type ScheduleDay = { date: string; shifts: Shift[] };

const initialShifts: Shift[] = [
  {
    id: 'SHF-001',
    name: 'Shift Pagi Dukcapil',
    startsAt: '07:30',
    endsAt: '13:00',
    placements: [
      { employeeId: 'PGW-003', counterId: 'LKT-001' },
      { employeeId: 'PGW-004', counterId: 'LKT-002' },
    ],
  },
  {
    id: 'SHF-002',
    name: 'Shift Siang Dukcapil',
    startsAt: '12:30',
    endsAt: '17:00',
    placements: [{ employeeId: 'PGW-006', counterId: '' }],
  },
];

const initialDays: ScheduleDay[] = [
  { date: '2026-11-25', shifts: initialShifts },
];
const dayFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  timeZone: 'UTC',
});
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

function dateLabel(date: string) {
  return date
    ? `${dayFormatter.format(new Date(date))}, ${dateFormatter.format(new Date(date))}`
    : '';
}

function shiftHours(shift: typeof emptyShift) {
  return `${shift.startsAt.replace(':', '.')}–${shift.endsAt.replace(':', '.')}`;
}

export default function ShiftAllocationPage() {
  const [days, setDays] = useState(initialDays);
  const [selectedDate, setSelectedDate] = useState('');
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [dateError, setDateError] = useState('');
  const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
  const [shiftDraft, setShiftDraft] = useState(emptyShift);
  const [createConfirmOpen, setCreateConfirmOpen] = useState(false);
  const [allocationShift, setAllocationShift] = useState<Shift | null>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [allocationConfirmOpen, setAllocationConfirmOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const selectedDay = days.find((day) => day.date === selectedDate);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredShifts = (selectedDay?.shifts ?? []).filter((shift) => {
    if (!normalizedQuery) return true;
    const fields = [
      shift.id,
      shift.name,
      shiftHours(shift),
      ...shift.placements.flatMap(({ employeeId, counterId }) => [
        employeeId,
        employeeOptions.find((employee) => employee.id === employeeId)?.name ??
          '',
        counterOptions.find((counter) => counter.id === counterId)?.name ?? '',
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
  const canAssign =
    placements.length > 0 && placements.every(({ counterId }) => counterId);

  function openDay(date: string) {
    setSelectedDate(date);
    setQuery('');
    setPage(1);
  }

  function addDay(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newDate) return;
    if (days.some((day) => day.date === newDate)) {
      setDateError('Tanggal ini sudah ada di daftar penugasan.');
      return;
    }
    setDays((current) =>
      [...current, { date: newDate, shifts: [] }].sort((first, second) =>
        second.date.localeCompare(first.date),
      ),
    );
    setDateDialogOpen(false);
    toast.success(`${dateLabel(newDate)} ditambahkan.`);
  }

  function saveShift() {
    const name = shiftDraft.name.trim();
    if (!selectedDay || !name || !shiftDraft.startsAt || !shiftDraft.endsAt)
      return;
    setDays((current) => {
      const nextId =
        Math.max(
          0,
          ...current.flatMap((day) =>
            day.shifts.map((shift) => Number(shift.id.slice(4))),
          ),
        ) + 1;
      const shift = {
        ...shiftDraft,
        name,
        id: `SHF-${String(nextId).padStart(3, '0')}`,
        placements: [],
      };
      return current.map((day) =>
        day.date === selectedDate
          ? { ...day, shifts: [...day.shifts, shift] }
          : day,
      );
    });
    setQuery('');
    setCreateConfirmOpen(false);
    setShiftDialogOpen(false);
    toast.success('Shift berhasil ditambahkan.');
  }

  function toggleEmployee(employeeId: string) {
    setPlacements((current) =>
      current.some((placement) => placement.employeeId === employeeId)
        ? current.filter((placement) => placement.employeeId !== employeeId)
        : [...current, { employeeId, counterId: '' }],
    );
  }

  function saveAllocation() {
    if (!allocationShift || !canAssign) return;
    setDays((current) =>
      current.map((day) =>
        day.date === selectedDate
          ? {
              ...day,
              shifts: day.shifts.map((shift) =>
                shift.id === allocationShift.id
                  ? { ...shift, placements }
                  : shift,
              ),
            }
          : day,
      ),
    );
    setAllocationConfirmOpen(false);
    setAllocationShift(null);
    toast.success('Penempatan pegawai berhasil disimpan.');
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {selectedDay && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openDay('')}
              className="-ml-2 mb-2"
            >
              <ArrowLeft aria-hidden="true" /> Kembali ke daftar tanggal
            </Button>
          )}
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            {selectedDay ? dateLabel(selectedDate) : 'Penugasan Shift'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {selectedDay
              ? CURRENT_ADMIN_OPD.name
              : 'Pilih tanggal untuk melihat dan mengatur penempatan pegawai.'}
          </p>
        </div>
        {selectedDay ? (
          <Button
            size="lg"
            onClick={() => {
              setShiftDraft(emptyShift);
              setShiftDialogOpen(true);
            }}
          >
            <Plus aria-hidden="true" /> Tambah Shift
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={() => {
              setNewDate('');
              setDateError('');
              setDateDialogOpen(true);
            }}
          >
            <Plus aria-hidden="true" /> Tambah Tanggal
          </Button>
        )}
      </header>

      {selectedDay ? (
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
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {filteredShifts.length} shift
            </span>
          </div>
          <Table className="min-w-[880px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <ThNumber>No.</ThNumber>
                <Th>ID shift</Th>
                <Th>Nama shift</Th>
                <Th>Jam kerja</Th>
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
                  <Td mono>{shift.id}</Td>
                  <Td className="min-w-40 font-medium">{shift.name}</Td>
                  <Td mono>{shiftHours(shift)}</Td>
                  <Td className="min-w-56">
                    {shift.placements.length === 0 ? (
                      <span className="text-muted-foreground">
                        Belum ada pegawai
                      </span>
                    ) : (
                      <ul className="space-y-2">
                        {shift.placements.map(({ employeeId, counterId }) => (
                          <li key={employeeId}>
                            <span className="block font-medium">
                              {employeeOptions.find(
                                (employee) => employee.id === employeeId,
                              )?.name ?? employeeId}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {counterOptions.find(
                                (counter) => counter.id === counterId,
                              )?.name ?? 'Loket belum ditentukan'}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Td>
                  <Td className="text-center">
                    <Badge>{shift.placements.length} pegawai</Badge>
                  </Td>
                  <Td>
                    <Button
                      type="button"
                      aria-label={`Tugaskan pegawai ke ${shift.name}`}
                      onClick={() => {
                        setAllocationShift(shift);
                        setPlacements(shift.placements);
                      }}
                    >
                      <UserPlus aria-hidden="true" /> Tugaskan pegawai
                    </Button>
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
      ) : (
        <ul
          aria-label="Jadwal per tanggal"
          className="divide-y overflow-hidden rounded-xl border border-table-nav-border bg-white"
        >
          {days.map((day) => (
            <li key={day.date}>
              <button
                type="button"
                onClick={() => openDay(day.date)}
                className="interactive flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:gap-4 sm:px-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <CalendarDays size={19} aria-hidden="true" />
                </span>
                <time
                  dateTime={day.date}
                  className="min-w-0 flex-1 text-sm font-semibold sm:text-base"
                >
                  {dateLabel(day.date)}
                </time>
                <span className="shrink-0 text-xs text-muted-foreground sm:text-sm">
                  {day.shifts.length} shift
                </span>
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

      <Dialog open={dateDialogOpen} onOpenChange={setDateDialogOpen}>
        <DialogContent>
          <form onSubmit={addDay} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Tambah Tanggal</DialogTitle>
              <DialogDescription>
                Tambahkan hari untuk penugasan shift.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="shift-date">Tanggal</Label>
              <Input
                id="shift-date"
                required
                type="date"
                value={newDate}
                aria-invalid={Boolean(dateError)}
                aria-describedby={dateError ? 'shift-date-error' : undefined}
                onChange={(event) => {
                  setNewDate(event.target.value);
                  setDateError('');
                }}
              />
              {newDate && (
                <p className="text-sm text-muted-foreground">
                  {dateLabel(newDate)}
                </p>
              )}
              {dateError && (
                <p
                  id="shift-date-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {dateError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDateDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">Tambah Tanggal</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={shiftDialogOpen} onOpenChange={setShiftDialogOpen}>
        <DialogContent>
          <form
            className="space-y-4"
            onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
              event.preventDefault();
              if (!shiftDraft.name.trim()) {
                toast.error('Nama shift wajib diisi.');
                return;
              }
              setCreateConfirmOpen(true);
            }}
          >
            <DialogHeader>
              <DialogTitle>Tambah Shift</DialogTitle>
              <DialogDescription>{dateLabel(selectedDate)}</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="shift-name">Nama shift</Label>
              <Input
                id="shift-name"
                required
                value={shiftDraft.name}
                onChange={(event) =>
                  setShiftDraft({ ...shiftDraft, name: event.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="shift-start">Jam mulai</Label>
                <Input
                  id="shift-start"
                  required
                  type="time"
                  value={shiftDraft.startsAt}
                  onChange={(event) =>
                    setShiftDraft({
                      ...shiftDraft,
                      startsAt: event.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shift-end">Jam selesai</Label>
                <Input
                  id="shift-end"
                  required
                  type="time"
                  value={shiftDraft.endsAt}
                  onChange={(event) =>
                    setShiftDraft({ ...shiftDraft, endsAt: event.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShiftDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">Tinjau Shift</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(allocationShift)}
        onOpenChange={(open) => {
          if (!open) setAllocationShift(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          {allocationShift && (
            <form
              className="space-y-5"
              onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
                event.preventDefault();
                if (canAssign) setAllocationConfirmOpen(true);
              }}
            >
              <DialogHeader>
                <DialogTitle>Tugaskan Pegawai</DialogTitle>
                <DialogDescription>
                  {allocationShift.name} · {dateLabel(selectedDate)} ·{' '}
                  {shiftHours(allocationShift)}
                </DialogDescription>
              </DialogHeader>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full justify-between"
                    />
                  }
                >
                  Cari dan pilih pegawai <ChevronsUpDown aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-(--anchor-width) p-0"
                >
                  <Command
                    filter={(value, search) =>
                      value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
                    }
                  >
                    <CommandInput placeholder="Cari nama, ID, atau jabatan..." />
                    <CommandList>
                      <CommandEmpty>Pegawai tidak ditemukan.</CommandEmpty>
                      <CommandGroup>
                        {employeeOptions.map((employee) => (
                          <CommandItem
                            key={employee.id}
                            value={`${employee.name} ${employee.id} ${employee.role}`}
                            data-checked={placements.some(
                              ({ employeeId }) => employeeId === employee.id,
                            )}
                            onSelect={() => toggleEmployee(employee.id)}
                          >
                            <span>
                              {employee.name}
                              <span className="block text-xs text-muted-foreground">
                                {employee.id} · {employee.role}
                              </span>
                            </span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {placements.length > 0 && (
                <ul className="divide-y rounded-lg border">
                  {placements.map(({ employeeId, counterId }) => {
                    const employeeName =
                      employeeOptions.find(
                        (employee) => employee.id === employeeId,
                      )?.name ?? employeeId;
                    return (
                      <li
                        key={employeeId}
                        className="flex flex-wrap items-center gap-3 p-3"
                      >
                        <span className="flex-1 text-sm font-medium">
                          {employeeName}
                        </span>
                        <NativeSelect
                          aria-label={`Loket untuk ${employeeName}`}
                          required
                          value={counterId}
                          onChange={(event) => {
                            const nextCounter = event.target.value;
                            setPlacements((current) =>
                              current.map((placement) =>
                                placement.employeeId === employeeId
                                  ? { ...placement, counterId: nextCounter }
                                  : placement,
                              ),
                            );
                          }}
                        >
                          <NativeSelectOption value="">
                            Pilih loket
                          </NativeSelectOption>
                          {counterOptions.map((counter) => (
                            <NativeSelectOption
                              key={counter.id}
                              value={counter.id}
                            >
                              {counter.name}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${employeeName}`}
                          onClick={() => toggleEmployee(employeeId)}
                        >
                          <X aria-hidden="true" />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAllocationShift(null)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={!canAssign}>
                  Tugaskan Pegawai
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={createConfirmOpen} onOpenChange={setCreateConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Simpan shift baru?</AlertDialogTitle>
            <AlertDialogDescription>
              {shiftDraft.name} · {dateLabel(selectedDate)} ·{' '}
              {shiftHours(shiftDraft)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kembali</AlertDialogCancel>
            <AlertDialogAction onClick={saveShift}>
              Simpan Shift
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={allocationConfirmOpen}
        onOpenChange={setAllocationConfirmOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Simpan penempatan pegawai?</AlertDialogTitle>
            <AlertDialogDescription>
              {placements.length} pegawai akan ditugaskan ke{' '}
              {allocationShift?.name} pada {dateLabel(selectedDate)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kembali</AlertDialogCancel>
            <AlertDialogAction onClick={saveAllocation}>
              Tugaskan Pegawai
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
