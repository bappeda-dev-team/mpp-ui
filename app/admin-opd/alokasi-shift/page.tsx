'use client';

import { useMemo, useState, type SubmitEvent } from 'react';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import CrudSelectionActions from '@/components/admin/crud-selection-actions';
import { SelectionCheckbox } from '@/components/admin/selection-controls';
import Pagination from '@/components/pagination';
import {
  Badge,
  EmptyState,
  Th,
  ThNumber,
  ThSelect,
  Td,
  TdNumber,
  TdSelect,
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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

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
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ShiftDraft>(emptyDraft);
  const [deleteOpen, setDeleteOpen] = useState(false);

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
        shift.agency,
      ].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [query, shifts]);

  const pageCount = Math.max(1, Math.ceil(filteredShifts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleShifts = filteredShifts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectedShifts = shifts.filter((shift) => selectedIds.has(shift.id));
  const allSelected =
    filteredShifts.length > 0 &&
    filteredShifts.every((shift) => selectedIds.has(shift.id));
  const someSelected =
    filteredShifts.some((shift) => selectedIds.has(shift.id)) && !allSelected;

  function toggleShift(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllShifts() {
    setSelectedIds(
      allSelected
        ? new Set()
        : new Set(filteredShifts.map((shift) => shift.id)),
    );
  }

  function updateDraft<K extends keyof ShiftDraft>(
    field: K,
    value: ShiftDraft[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function openAdd() {
    setEditingId(null);
    setDraft(emptyDraft);
    setEditorOpen(true);
  }

  function openEdit() {
    const shift = selectedShifts[0];
    if (!shift || selectedShifts.length !== 1) return;

    setEditingId(shift.id);
    setDraft({
      name: shift.name,
      days: shift.days,
      startsAt: shift.startsAt,
      endsAt: shift.endsAt,
      employeeIds: shift.employeeIds,
      employeeNames: shift.employeeNames,
      agency: shift.agency,
    });
    setEditorOpen(true);
  }

  function saveShift(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingId) {
      setShifts((current) =>
        current.map((shift) =>
          shift.id === editingId ? { ...shift, ...draft } : shift,
        ),
      );
      setSelectedIds(new Set());
      setEditorOpen(false);
      toast.success('Shift dan alokasi berhasil diubah', {
        description: `${draft.name} telah diperbarui.`,
      });
      return;
    }

    const nextNumber =
      Math.max(
        0,
        ...shifts.map((shift) => Number(shift.id.replace('SHF-', ''))),
      ) + 1;
    setShifts((current) => [
      ...current,
      { id: `SHF-${String(nextNumber).padStart(3, '0')}`, ...draft },
    ]);
    setEditorOpen(false);
    toast.success('Shift berhasil ditambahkan', {
      description: `${draft.name} telah dialokasikan ke pegawai.`,
    });
  }

  function deleteSelected() {
    const selectedCount = selectedShifts.length;
    if (selectedCount === 0) return;

    const remainingCount = shifts.length - selectedCount;
    const nextPageCount = Math.max(1, Math.ceil(remainingCount / pageSize));
    setShifts((current) =>
      current.filter((shift) => !selectedIds.has(shift.id)),
    );
    setSelectedIds(new Set());
    setPage((current) => Math.min(current, nextPageCount));
    setDeleteOpen(false);
    toast.success(
      selectedCount === 1
        ? 'Shift berhasil dihapus'
        : `${selectedCount} shift berhasil dihapus`,
    );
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
                setSelectedIds(new Set());
                setPage(1);
              }}
              placeholder="Cari shift, pegawai, atau OPD"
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

        <CrudSelectionActions
          selectedCount={selectedShifts.length}
          itemLabel="shift"
          onClear={() => setSelectedIds(new Set())}
          onEdit={openEdit}
          onDelete={() => setDeleteOpen(true)}
        />

        <Table className="min-w-310">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThSelect>
                <SelectionCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={filteredShifts.length === 0}
                  onChange={toggleAllShifts}
                  label={
                    allSelected
                      ? 'Batalkan pilihan semua shift'
                      : 'Pilih semua shift'
                  }
                />
              </ThSelect>
              <ThNumber>No.</ThNumber>
              <Th>ID shift</Th>
              <Th>Nama shift</Th>
              <Th>Hari</Th>
              <Th className="text-center">Jam mulai</Th>
              <Th className="text-center">Jam selesai</Th>
              <Th>Pegawai dialokasikan</Th>
              <Th>OPD</Th>
              <Th className="text-center">Jumlah pegawai</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleShifts.length === 0 && <EmptyState colSpan={10} />}
            {visibleShifts.map((shift, index) => (
              <TableRow
                key={shift.id}
                data-state={selectedIds.has(shift.id) ? 'selected' : undefined}
                className="data-[state=selected]:bg-[#eff7f4]"
              >
                <TdSelect>
                  <SelectionCheckbox
                    checked={selectedIds.has(shift.id)}
                    onChange={() => toggleShift(shift.id)}
                    label={`Pilih ${shift.name}`}
                  />
                </TdSelect>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {shift.id}
                </Td>
                <Td className="min-w-56 font-medium">{shift.name}</Td>
                <Td className="min-w-36">{shift.days}</Td>
                <Td mono className="text-center">
                  {shift.startsAt}
                </Td>
                <Td mono className="text-center">
                  {shift.endsAt}
                </Td>
                <Td className="min-w-72">
                  <span className="block font-medium">
                    {shift.employeeNames}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {shift.employeeIds}
                  </span>
                </Td>
                <Td className="min-w-44">{shift.agency}</Td>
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
        <DialogContent className="sm:max-w-2xl">
          <form onSubmit={saveShift}>
            <DialogHeader>
              <DialogTitle>
                {editingId ? 'Ubah Shift dan Alokasi' : 'Alokasi Shift'}
              </DialogTitle>
              <DialogDescription>
                Tentukan jadwal shift dan pegawai yang akan menjalankannya.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <Field label="Nama shift">
                <Input
                  required
                  value={draft.name}
                  onChange={(event) => updateDraft('name', event.target.value)}
                />
              </Field>
              <Field label="Hari">
                <Input
                  required
                  value={draft.days}
                  onChange={(event) => updateDraft('days', event.target.value)}
                  placeholder="Contoh: Senin–Jumat"
                />
              </Field>
              <Field label="Jam mulai">
                <Input
                  required
                  type="time"
                  value={draft.startsAt.replace('.', ':')}
                  onChange={(event) =>
                    updateDraft(
                      'startsAt',
                      event.target.value.replace(':', '.'),
                    )
                  }
                />
              </Field>
              <Field label="Jam selesai">
                <Input
                  required
                  type="time"
                  value={draft.endsAt.replace('.', ':')}
                  onChange={(event) =>
                    updateDraft('endsAt', event.target.value.replace(':', '.'))
                  }
                />
              </Field>
              <Field label="ID pegawai">
                <Input
                  required
                  value={draft.employeeIds}
                  onChange={(event) =>
                    updateDraft('employeeIds', event.target.value)
                  }
                  placeholder="Pisahkan dengan koma: PGW-003, PGW-004"
                />
              </Field>
              <Field label="Nama pegawai">
                <Input
                  required
                  value={draft.employeeNames}
                  onChange={(event) =>
                    updateDraft('employeeNames', event.target.value)
                  }
                  placeholder="Pisahkan nama dengan koma"
                />
              </Field>
              <Field label="OPD">
                <Input
                  required
                  readOnly
                  value={draft.agency}
                  onChange={(event) =>
                    updateDraft('agency', event.target.value)
                  }
                />
              </Field>
            </div>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
              >
                {editingId ? 'Simpan Perubahan' : 'Tambah dan Alokasikan'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus shift dipilih?</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedShifts.length} shift beserta alokasinya akan dihapus.
              Aksi ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteSelected}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Hapus {selectedShifts.length} shift
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
