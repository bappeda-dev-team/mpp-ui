'use client';

import { useMemo, useState, type SubmitEvent } from 'react';
import {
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
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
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

type ShiftRecord = {
  id: string;
  name: string;
  days: string;
  startsAt: string;
  endsAt: string;
  employeeIds: string;
  employeeNames: string;
  agency: string;
};

type ShiftDraft = Omit<ShiftRecord, 'id'>;

type EmployeeOption = {
  id: string;
  name: string;
  role: string;
};

const employeeOptions: EmployeeOption[] = [
  { id: 'PGW-003', name: 'Sinta Rahma', role: 'Petugas loket' },
  { id: 'PGW-004', name: 'Raka Aditya', role: 'Petugas verifikasi' },
  { id: 'PGW-006', name: 'Maya Putri', role: 'Petugas loket' },
  { id: 'PGW-021', name: 'Ardi Pratama', role: 'Petugas layanan' },
  { id: 'PGW-022', name: 'Nabila Ayu', role: 'Petugas administrasi' },
];

const initialShifts: ShiftRecord[] = [
  {
    id: 'SHF-001',
    name: 'Shift Pagi Dukcapil',
    days: 'Senin–Jumat',
    startsAt: '07.30',
    endsAt: '13.00',
    employeeIds: 'PGW-003, PGW-004',
    employeeNames: 'Sinta Rahma, Raka Aditya',
    agency: 'Disdukcapil',
  },
  {
    id: 'SHF-002',
    name: 'Shift Siang Dukcapil',
    days: 'Senin–Jumat',
    startsAt: '12.30',
    endsAt: '17.00',
    employeeIds: 'PGW-006',
    employeeNames: 'Maya Putri',
    agency: 'Disdukcapil',
  },
  {
    id: 'SHF-003',
    name: 'Shift Pagi Perizinan',
    days: 'Senin–Jumat',
    startsAt: '07.45',
    endsAt: '13.15',
    employeeIds: 'PGW-005, PGW-015',
    employeeNames: 'Dewi Lestari, Farhan Akbar',
    agency: 'DPMPTSP',
  },
  {
    id: 'SHF-004',
    name: 'Shift Siang Perizinan',
    days: 'Senin–Kamis',
    startsAt: '12.45',
    endsAt: '16.30',
    employeeIds: 'PGW-016',
    employeeNames: 'Intan Permata',
    agency: 'DPMPTSP',
  },
  {
    id: 'SHF-005',
    name: 'Shift Pajak Daerah',
    days: 'Senin–Jumat',
    startsAt: '08.00',
    endsAt: '15.00',
    employeeIds: 'PGW-007',
    employeeNames: 'Bagus Wicaksono',
    agency: 'Bapenda',
  },
  {
    id: 'SHF-006',
    name: 'Shift Layanan Kesehatan',
    days: 'Senin–Jumat',
    startsAt: '08.00',
    endsAt: '14.30',
    employeeIds: 'PGW-017, PGW-018',
    employeeNames: 'Ratih Anggraini, Yoga Prakoso',
    agency: 'Dinas Kesehatan',
  },
  {
    id: 'SHF-007',
    name: 'Shift BPJS Pagi',
    days: 'Senin–Jumat',
    startsAt: '07.30',
    endsAt: '13.00',
    employeeIds: 'PGW-008',
    employeeNames: 'Nadia Sari',
    agency: 'BPJS Kesehatan',
  },
  {
    id: 'SHF-008',
    name: 'Shift BPJS Siang',
    days: 'Senin–Jumat',
    startsAt: '12.30',
    endsAt: '16.30',
    employeeIds: 'PGW-019',
    employeeNames: 'Rahmat Hidayat',
    agency: 'BPJS Kesehatan',
  },
  {
    id: 'SHF-009',
    name: 'Shift Imigrasi',
    days: 'Senin–Kamis',
    startsAt: '08.00',
    endsAt: '15.00',
    employeeIds: 'PGW-009',
    employeeNames: 'Arief Wibowo',
    agency: 'Kantor Imigrasi',
  },
  {
    id: 'SHF-010',
    name: 'Shift Pertanahan',
    days: 'Senin–Jumat',
    startsAt: '08.00',
    endsAt: '15.30',
    employeeIds: 'PGW-010',
    employeeNames: 'Sari Wulandari',
    agency: 'Kantor Pertanahan',
  },
  {
    id: 'SHF-011',
    name: 'Shift Samsat',
    days: 'Senin–Sabtu',
    startsAt: '08.00',
    endsAt: '14.00',
    employeeIds: 'PGW-011, PGW-020',
    employeeNames: 'Bima Mahendra, Gilang Ramadhan',
    agency: 'Samsat',
  },
  {
    id: 'SHF-012',
    name: 'Shift Utilitas Publik',
    days: 'Senin–Jumat',
    startsAt: '08.00',
    endsAt: '16.00',
    employeeIds: 'PGW-013, PGW-014',
    employeeNames: 'Reza Firmansyah, Tania Maharani',
    agency: 'PLN & PDAM',
  },
];

const emptyDraft: ShiftDraft = {
  name: '',
  days: '',
  startsAt: '',
  endsAt: '',
  employeeIds: '',
  employeeNames: '',
  agency: CURRENT_ADMIN_OPD.name,
};

function getAllocationCount(employeeIds: string) {
  return employeeIds
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean).length;
}

export default function ShiftAllocationPage() {
  const [shifts, setShifts] = useState(() =>
    initialShifts.filter((shift) => shift.agency === CURRENT_ADMIN_OPD.name),
  );
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ShiftDraft>(emptyDraft);
  const [createConfirmOpen, setCreateConfirmOpen] = useState(false);
  const [allocationShiftId, setAllocationShiftId] = useState<string | null>(
    null,
  );
  const [allocationEmployeeIds, setAllocationEmployeeIds] = useState<
    Set<string>
  >(new Set());
  const [allocationConfirmOpen, setAllocationConfirmOpen] = useState(false);
  const [employeePickerOpen, setEmployeePickerOpen] = useState(false);

  const filteredShifts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return shifts;

    return shifts.filter((shift) =>
      [
        shift.id,
        shift.name,
        shift.days,
        shift.startsAt,
        shift.endsAt,
        shift.employeeIds,
        shift.employeeNames,
      ].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [query, shifts]);

  const pageCount = Math.max(1, Math.ceil(filteredShifts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleShifts = filteredShifts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const allocationShift = shifts.find(
    (shift) => shift.id === allocationShiftId,
  );
  const allocationEmployees = employeeOptions.filter((employee) =>
    allocationEmployeeIds.has(employee.id),
  );

  function updateDraft<K extends keyof ShiftDraft>(
    field: K,
    value: ShiftDraft[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function openAdd() {
    setDraft(emptyDraft);
    setEditorOpen(true);
  }

  function requestCreateShift(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !draft.name.trim() ||
      !draft.days.trim() ||
      !draft.startsAt ||
      !draft.endsAt
    ) {
      toast.error('Lengkapi nama, hari, dan jam shift.');
      return;
    }
    setCreateConfirmOpen(true);
  }

  function createShift() {
    const nextNumber =
      Math.max(
        0,
        ...shifts.map((shift) => Number(shift.id.replace('SHF-', ''))),
      ) + 1;
    setShifts((current) => [
      ...current,
      { id: `SHF-${String(nextNumber).padStart(3, '0')}`, ...draft },
    ]);
    setCreateConfirmOpen(false);
    setEditorOpen(false);
    toast.success('Shift berhasil ditambahkan', {
      description: `${draft.name} siap dialokasikan ke pegawai.`,
    });
  }

  function openAllocation(shift: ShiftRecord) {
    setAllocationShiftId(shift.id);
    setEmployeePickerOpen(false);
    setAllocationEmployeeIds(
      new Set(
        shift.employeeIds
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    );
  }

  function toggleAllocationEmployee(employeeId: string) {
    setAllocationEmployeeIds((current) => {
      const next = new Set(current);
      if (next.has(employeeId)) next.delete(employeeId);
      else next.add(employeeId);
      return next;
    });
  }

  function requestAllocation(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (allocationEmployeeIds.size === 0) return;
    setAllocationConfirmOpen(true);
  }

  function confirmAllocation() {
    if (!allocationShift) return;

    const employeeIds = allocationEmployees
      .map((employee) => employee.id)
      .join(', ');
    const employeeNames = allocationEmployees
      .map((employee) => employee.name)
      .join(', ');

    setShifts((current) =>
      current.map((shift) =>
        shift.id === allocationShift.id
          ? { ...shift, employeeIds, employeeNames }
          : shift,
      ),
    );
    setAllocationConfirmOpen(false);
    setAllocationShiftId(null);
    toast.success('Pegawai berhasil dialokasikan', {
      description: `${allocationEmployees.length} pegawai dialokasikan ke ${allocationShift.name}.`,
    });
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            Alokasi Shift
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Atur waktu kerja dan alokasikan pegawai ke setiap shift pelayanan.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="interactive inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
        >
          <Plus size={16} aria-hidden="true" /> Tambah Shift
        </button>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar shift dan alokasi pegawai"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[#f7f8fa] px-4 py-3">
          <div className="relative min-w-64 flex-1 sm:max-w-md">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Cari shift atau pegawai"
              className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
              aria-label="Cari alokasi shift"
            />
          </div>

          <span className="text-xs text-muted-foreground" aria-live="polite">
            <strong className="font-semibold text-foreground">
              {filteredShifts.length}
            </strong>{' '}
            shift
          </span>
        </div>

        <Table className="min-w-270">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNumber>No.</ThNumber>
              <Th>ID shift</Th>
              <Th>Nama shift</Th>
              <Th>Aksi</Th>
              <Th>Hari</Th>
              <Th className="text-center">Jam mulai</Th>
              <Th className="text-center">Jam selesai</Th>
              <Th>Pegawai dialokasikan</Th>
              <Th className="text-center">Jumlah pegawai</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleShifts.length === 0 && <EmptyState colSpan={9} />}
            {visibleShifts.map((shift, index) => (
              <TableRow key={shift.id}>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {shift.id}
                </Td>
                <Td className="min-w-56 font-medium">{shift.name}</Td>
                <Td className="min-w-60">
                  <button
                    type="button"
                    onClick={() => openAllocation(shift)}
                    aria-label={`Alokasikan pegawai ke ${shift.name}`}
                    className="interactive inline-flex h-11 min-w-52 items-center justify-center gap-2 rounded-lg border border-primary bg-primary px-4 text-[15px] font-bold whitespace-nowrap text-primary-foreground shadow-sm hover:border-[#173e35] hover:bg-[#1e514a] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary active:bg-[#173e35]"
                  >
                    <UserPlus size={18} strokeWidth={2.25} aria-hidden="true" />
                    Alokasikan pegawai
                  </button>
                </Td>
                <Td className="min-w-36">{shift.days}</Td>
                <Td mono className="text-center">
                  {shift.startsAt}
                </Td>
                <Td mono className="text-center">
                  {shift.endsAt}
                </Td>
                <Td className="min-w-72">
                  {shift.employeeNames ? (
                    <>
                      <span className="block font-medium">
                        {shift.employeeNames}
                      </span>
                      <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                        {shift.employeeIds}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Belum ada pegawai
                    </span>
                  )}
                </Td>
                <Td className="text-center">
                  <Badge>{getAllocationCount(shift.employeeIds)} pegawai</Badge>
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
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </section>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-lg **:data-[slot=dialog-close]:top-4 **:data-[slot=dialog-close]:right-4">
          <form
            onSubmit={requestCreateShift}
            className="flex max-h-[calc(100dvh-2rem)] flex-col"
          >
            <DialogHeader className="shrink-0 items-center border-b border-border px-6 pt-8 pb-6 text-center sm:px-8">
              <span className="mb-2 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <CalendarDays className="size-6" aria-hidden="true" />
              </span>
              <DialogTitle className="text-xl leading-tight font-semibold tracking-tight">
                Tambah Shift
              </DialogTitle>
              <DialogDescription className="max-w-sm leading-6">
                Atur detail dan jam kerja untuk shift baru.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-7 overflow-y-auto px-6 py-6 sm:px-8">
              <section
                aria-labelledby="shift-details-heading"
                className="space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    1
                  </span>
                  <h3
                    id="shift-details-heading"
                    className="text-sm font-semibold text-foreground"
                  >
                    Detail shift
                  </h3>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-shift-name">Nama shift</Label>
                    <Input
                      id="new-shift-name"
                      required
                      className="h-11 rounded-xl px-3.5"
                      placeholder="Contoh: Shift Pagi Dukcapil"
                      value={draft.name}
                      onChange={(event) =>
                        updateDraft('name', event.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-shift-days">Hari</Label>
                    <Input
                      id="new-shift-days"
                      required
                      className="h-11 rounded-xl px-3.5"
                      placeholder="Contoh: Senin–Jumat"
                      value={draft.days}
                      onChange={(event) =>
                        updateDraft('days', event.target.value)
                      }
                    />
                  </div>
                </div>
              </section>

              <section
                aria-labelledby="shift-hours-heading"
                className="space-y-4 border-t border-border pt-6"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    2
                  </span>
                  <h3
                    id="shift-hours-heading"
                    className="text-sm font-semibold text-foreground"
                  >
                    Waktu kerja
                  </h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="new-shift-start">Jam mulai</Label>
                    <Input
                      id="new-shift-start"
                      required
                      type="time"
                      className="h-11 rounded-xl px-3.5"
                      value={draft.startsAt.replace('.', ':')}
                      onChange={(event) =>
                        updateDraft(
                          'startsAt',
                          event.target.value.replace(':', '.'),
                        )
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-shift-end">Jam selesai</Label>
                    <Input
                      id="new-shift-end"
                      required
                      type="time"
                      className="h-11 rounded-xl px-3.5"
                      value={draft.endsAt.replace('.', ':')}
                      onChange={(event) =>
                        updateDraft(
                          'endsAt',
                          event.target.value.replace(':', '.'),
                        )
                      }
                    />
                  </div>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  Pegawai dapat dialokasikan setelah shift disimpan.
                </p>
              </section>
            </div>

            <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none px-6 py-5 sm:flex-col-reverse sm:justify-start sm:px-8">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="interactive h-9 w-full rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Batal
              </button>
              <button
                type="submit"
                className="interactive flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
              >
                Tinjau dan Simpan
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(allocationShift)}
        onOpenChange={(open) => {
          if (!open) setAllocationShiftId(null);
        }}
      >
        <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden p-0 sm:max-w-2xl **:data-[slot=dialog-close]:top-4 **:data-[slot=dialog-close]:right-4 **:data-[slot=dialog-close]:size-9 **:data-[slot=dialog-close]:rounded-lg">
          {allocationShift && (
            <form
              onSubmit={requestAllocation}
              className="flex max-h-[92dvh] min-h-0 flex-col"
            >
              <DialogHeader className="shrink-0 border-b border-border px-5 py-5 pr-16 sm:px-7 sm:py-6 sm:pr-20">
                <DialogTitle className="text-xl leading-tight font-semibold tracking-[-0.02em]">
                  Alokasikan Pegawai
                </DialogTitle>
                <DialogDescription className="leading-6">
                  Pilih pegawai yang akan bertugas pada shift ini.
                </DialogDescription>
              </DialogHeader>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7 sm:py-7">
                <section aria-labelledby="shift-information-heading">
                  <div className="mb-4 flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                    >
                      1
                    </span>
                    <div>
                      <h3
                        id="shift-information-heading"
                        className="font-semibold leading-7"
                      >
                        Informasi shift
                      </h3>
                      <p className="text-sm leading-5 text-muted-foreground">
                        Pastikan jadwal yang akan menerima alokasi sudah benar.
                      </p>
                    </div>
                  </div>

                  <dl className="grid overflow-hidden rounded-lg border border-border bg-[#f7faf8] sm:grid-cols-[1fr_auto]">
                    <div className="px-4 py-3.5">
                      <dt className="text-xs font-medium text-muted-foreground">
                        Nama shift
                      </dt>
                      <dd className="mt-1 font-semibold">
                        {allocationShift.name}
                      </dd>
                    </div>
                    <div className="border-t border-border px-4 py-3.5 sm:min-w-52 sm:border-t-0 sm:border-l">
                      <dt className="text-xs font-medium text-muted-foreground">
                        Jadwal
                      </dt>
                      <dd className="mt-1 text-sm font-semibold">
                        {allocationShift.days}, {allocationShift.startsAt} -{' '}
                        {allocationShift.endsAt}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section
                  aria-labelledby="employee-selection-heading"
                  className="mt-7 border-t border-border pt-7"
                >
                  <div className="mb-5 flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                    >
                      2
                    </span>
                    <div>
                      <h3
                        id="employee-selection-heading"
                        className="font-semibold leading-7"
                      >
                        Pilih pegawai
                      </h3>
                      <p className="text-sm leading-5 text-muted-foreground">
                        Cari berdasarkan nama, ID pegawai, atau jabatan.
                      </p>
                    </div>
                  </div>

                  <Popover
                    open={employeePickerOpen}
                    onOpenChange={setEmployeePickerOpen}
                  >
                    <PopoverTrigger
                      render={
                        <button
                          type="button"
                          aria-label="Buka pencarian pegawai"
                          className="interactive flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-input bg-white px-3 py-2 text-left text-sm outline-none hover:border-primary/50 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                        />
                      }
                    >
                      <span
                        className={
                          allocationEmployeeIds.size > 0
                            ? 'font-medium text-foreground'
                            : 'text-muted-foreground'
                        }
                      >
                        {allocationEmployeeIds.size > 0
                          ? `${allocationEmployeeIds.size} pegawai dipilih`
                          : 'Cari dan pilih pegawai'}
                      </span>
                      <ChevronsUpDown
                        size={16}
                        className="shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      sideOffset={6}
                      className="w-(--anchor-width) gap-0 overflow-hidden p-0"
                    >
                      <Command
                        filter={(value, search) =>
                          value.toLowerCase().includes(search.toLowerCase())
                            ? 1
                            : 0
                        }
                      >
                        <CommandInput placeholder="Cari nama, ID, atau jabatan..." />
                        <CommandList>
                          <CommandEmpty>Pegawai tidak ditemukan.</CommandEmpty>
                          <CommandGroup heading="Pegawai tersedia">
                            {employeeOptions.map((employee) => {
                              const checked = allocationEmployeeIds.has(
                                employee.id,
                              );
                              return (
                                <CommandItem
                                  key={employee.id}
                                  value={`${employee.name} ${employee.id} ${employee.role}`}
                                  data-checked={checked}
                                  onSelect={() =>
                                    toggleAllocationEmployee(employee.id)
                                  }
                                  className="items-start py-2.5"
                                >
                                  <span className="min-w-0">
                                    <span className="block font-medium">
                                      {employee.name}
                                    </span>
                                    <span className="mt-0.5 block text-xs text-muted-foreground">
                                      {employee.id} · {employee.role}
                                    </span>
                                  </span>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  <div className="mt-4" aria-live="polite">
                    {allocationEmployees.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {allocationEmployees.map((employee) => (
                          <span
                            key={employee.id}
                            className="inline-flex h-8 items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 pr-1.5 pl-2.5 text-xs font-semibold text-primary"
                          >
                            {employee.name}
                            <button
                              type="button"
                              onClick={() =>
                                toggleAllocationEmployee(employee.id)
                              }
                              aria-label={`Hapus ${employee.name} dari pilihan`}
                              className="interactive inline-flex size-6 items-center justify-center rounded-md hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary"
                            >
                              <X size={13} aria-hidden="true" />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Belum ada pegawai dipilih. Pilih minimal satu pegawai.
                      </p>
                    )}
                  </div>
                </section>
              </div>

              <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none px-5 py-4 sm:px-7">
                <button
                  type="button"
                  onClick={() => setAllocationShiftId(null)}
                  className="interactive h-10 rounded-lg border border-border bg-white px-4 text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={allocationEmployeeIds.size === 0}
                  className="interactive h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Tinjau Alokasi
                </button>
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
              {draft.name} akan disimpan dengan jadwal {draft.days},{' '}
              {draft.startsAt} - {draft.endsAt}. Pegawai dapat dialokasikan
              setelah shift tersedia di tabel.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={createShift}
              className="bg-primary text-primary-foreground hover:bg-[#1e514a]"
            >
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
            <AlertDialogTitle>Konfirmasi alokasi pegawai?</AlertDialogTitle>
            <AlertDialogDescription>
              {allocationEmployees.length} pegawai akan dialokasikan ke{' '}
              {allocationShift?.name}. Pastikan pilihan sudah sesuai sebelum
              disimpan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kembali</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAllocation}
              className="bg-primary text-primary-foreground hover:bg-[#1e514a]"
            >
              Ya, Alokasikan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
