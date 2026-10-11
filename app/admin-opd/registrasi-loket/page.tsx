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

type CounterStatus = 'Online' | 'Offline';

type CounterRecord = {
  id: string;
  number: string;
  name: string;
  employeeId: string;
  operatorName: string;
  agency: string;
  status: CounterStatus;
};

type CounterDraft = Omit<CounterRecord, 'id'>;

const initialCounters: CounterRecord[] = [
  {
    id: 'LKT-001',
    number: '01',
    name: 'Loket Dukcapil A',
    employeeId: 'PGW-003',
    operatorName: 'Sinta Rahma',
    agency: 'Disdukcapil',
    status: 'Online',
  },
  {
    id: 'LKT-002',
    number: '02',
    name: 'Loket Dukcapil B',
    employeeId: 'PGW-004',
    operatorName: 'Raka Aditya',
    agency: 'Disdukcapil',
    status: 'Online',
  },
  {
    id: 'LKT-003',
    number: '03',
    name: 'Loket Perizinan',
    employeeId: 'PGW-005',
    operatorName: 'Dewi Lestari',
    agency: 'DPMPTSP',
    status: 'Online',
  },
  {
    id: 'LKT-004',
    number: '04',
    name: 'Loket Pajak Daerah',
    employeeId: 'PGW-007',
    operatorName: 'Bagus Wicaksono',
    agency: 'Bapenda',
    status: 'Offline',
  },
  {
    id: 'LKT-005',
    number: '05',
    name: 'Loket Kesehatan',
    employeeId: 'PGW-006',
    operatorName: 'Maya Putri',
    agency: 'Dinas Kesehatan',
    status: 'Online',
  },
  {
    id: 'LKT-006',
    number: '06',
    name: 'Loket BPJS',
    employeeId: 'PGW-008',
    operatorName: 'Nadia Sari',
    agency: 'BPJS Kesehatan',
    status: 'Online',
  },
  {
    id: 'LKT-007',
    number: '07',
    name: 'Loket Imigrasi',
    employeeId: 'PGW-009',
    operatorName: 'Arief Wibowo',
    agency: 'Kantor Imigrasi',
    status: 'Offline',
  },
  {
    id: 'LKT-008',
    number: '08',
    name: 'Loket Pertanahan',
    employeeId: 'PGW-010',
    operatorName: 'Sari Wulandari',
    agency: 'Kantor Pertanahan',
    status: 'Online',
  },
  {
    id: 'LKT-009',
    number: '09',
    name: 'Loket Samsat',
    employeeId: 'PGW-011',
    operatorName: 'Bima Mahendra',
    agency: 'Samsat',
    status: 'Online',
  },
  {
    id: 'LKT-010',
    number: '10',
    name: 'Loket Kementerian Agama',
    employeeId: 'PGW-012',
    operatorName: 'Niken Larasati',
    agency: 'Kementerian Agama',
    status: 'Online',
  },
  {
    id: 'LKT-011',
    number: '11',
    name: 'Loket PLN',
    employeeId: 'PGW-013',
    operatorName: 'Reza Firmansyah',
    agency: 'PLN',
    status: 'Offline',
  },
  {
    id: 'LKT-012',
    number: '12',
    name: 'Loket PDAM',
    employeeId: 'PGW-014',
    operatorName: 'Tania Maharani',
    agency: 'PDAM',
    status: 'Online',
  },
];

const emptyDraft: CounterDraft = {
  number: '',
  name: '',
  employeeId: '',
  operatorName: '',
  agency: CURRENT_ADMIN_OPD.name,
  status: 'Offline',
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

export default function CounterRegistrationPage() {
  const [counters, setCounters] = useState(() =>
    initialCounters.filter(
      (counter) => counter.agency === CURRENT_ADMIN_OPD.name,
    ),
  );
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CounterDraft>(emptyDraft);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const filteredCounters = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return counters;

    return counters.filter((counter) =>
      [
        counter.id,
        counter.number,
        counter.name,
        counter.employeeId,
        counter.operatorName,
        counter.agency,
        counter.status,
      ].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [counters, query]);

  const pageCount = Math.max(1, Math.ceil(filteredCounters.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleCounters = filteredCounters.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectedCounters = counters.filter((counter) =>
    selectedIds.has(counter.id),
  );
  const allSelected =
    filteredCounters.length > 0 &&
    filteredCounters.every((counter) => selectedIds.has(counter.id));
  const someSelected =
    filteredCounters.some((counter) => selectedIds.has(counter.id)) &&
    !allSelected;

  function toggleCounter(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllCounters() {
    setSelectedIds(
      allSelected
        ? new Set()
        : new Set(filteredCounters.map((counter) => counter.id)),
    );
  }

  function updateDraft<K extends keyof CounterDraft>(
    field: K,
    value: CounterDraft[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function openAdd() {
    setEditingId(null);
    setDraft(emptyDraft);
    setEditorOpen(true);
  }

  function openEdit() {
    const counter = selectedCounters[0];
    if (!counter || selectedCounters.length !== 1) return;

    setEditingId(counter.id);
    setDraft({
      number: counter.number,
      name: counter.name,
      employeeId: counter.employeeId,
      operatorName: counter.operatorName,
      agency: counter.agency,
      status: counter.status,
    });
    setEditorOpen(true);
  }

  function saveCounter(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingId) {
      setCounters((current) =>
        current.map((counter) =>
          counter.id === editingId ? { ...counter, ...draft } : counter,
        ),
      );
      setSelectedIds(new Set());
      setEditorOpen(false);
      toast.success('Loket berhasil diubah', {
        description: `${draft.name} telah diperbarui.`,
      });
      return;
    }

    const nextNumber =
      Math.max(
        0,
        ...counters.map((counter) => Number(counter.id.replace('LKT-', ''))),
      ) + 1;
    setCounters((current) => [
      ...current,
      { id: `LKT-${String(nextNumber).padStart(3, '0')}`, ...draft },
    ]);
    setEditorOpen(false);
    toast.success('Loket berhasil diregistrasikan', {
      description: `${draft.name} masuk ke daftar loket.`,
    });
  }

  function deleteSelected() {
    const selectedCount = selectedCounters.length;
    if (selectedCount === 0) return;

    const remainingCount = counters.length - selectedCount;
    const nextPageCount = Math.max(1, Math.ceil(remainingCount / pageSize));
    setCounters((current) =>
      current.filter((counter) => !selectedIds.has(counter.id)),
    );
    setSelectedIds(new Set());
    setPage((current) => Math.min(current, nextPageCount));
    setDeleteOpen(false);
    toast.success(
      selectedCount === 1
        ? 'Loket berhasil dihapus'
        : `${selectedCount} loket berhasil dihapus`,
    );
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            Registrasi Loket
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Daftarkan loket pelayanan dan tentukan operator yang bertugas.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="interactive inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
        >
          <Plus size={16} aria-hidden="true" /> Tambah Loket
        </button>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar loket pelayanan"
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
              placeholder="Cari loket, operator, atau OPD"
              className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
              aria-label="Cari registrasi loket"
            />
          </div>

          <span className="text-xs text-muted-foreground" aria-live="polite">
            <strong className="font-semibold text-foreground">
              {filteredCounters.length}
            </strong>{' '}
            loket
          </span>
        </div>

        <CrudSelectionActions
          selectedCount={selectedCounters.length}
          itemLabel="loket"
          onClear={() => setSelectedIds(new Set())}
          onEdit={openEdit}
          onDelete={() => setDeleteOpen(true)}
        />

        <Table className="min-w-280">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThSelect>
                <SelectionCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={filteredCounters.length === 0}
                  onChange={toggleAllCounters}
                  label={
                    allSelected
                      ? 'Batalkan pilihan semua loket'
                      : 'Pilih semua loket'
                  }
                />
              </ThSelect>
              <ThNumber>No.</ThNumber>
              <Th>ID loket</Th>
              <Th>Nomor loket</Th>
              <Th>Nama loket</Th>
              <Th>Pegawai bertugas</Th>
              <Th>OPD</Th>
              <Th className="text-center">Status loket</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleCounters.length === 0 && <EmptyState colSpan={8} />}
            {visibleCounters.map((counter, index) => (
              <TableRow
                key={counter.id}
                data-state={
                  selectedIds.has(counter.id) ? 'selected' : undefined
                }
                className="data-[state=selected]:bg-[#eff7f4]"
              >
                <TdSelect>
                  <SelectionCheckbox
                    checked={selectedIds.has(counter.id)}
                    onChange={() => toggleCounter(counter.id)}
                    label={`Pilih ${counter.name}`}
                  />
                </TdSelect>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {counter.id}
                </Td>
                <Td mono className="text-center">
                  {counter.number}
                </Td>
                <Td className="min-w-56 font-medium">{counter.name}</Td>
                <Td className="min-w-52">
                  <span className="block font-medium">
                    {counter.operatorName}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {counter.employeeId}
                  </span>
                </Td>
                <Td className="min-w-44">{counter.agency}</Td>
                <Td className="text-center">
                  <Badge
                    className={
                      counter.status === 'Online'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }
                  >
                    {counter.status}
                  </Badge>
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={filteredCounters.length}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </section>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-xl">
          <form onSubmit={saveCounter}>
            <DialogHeader>
              <DialogTitle>
                {editingId ? 'Ubah Loket' : 'Registrasi Loket'}
              </DialogTitle>
              <DialogDescription>
                Lengkapi identitas loket dan pegawai yang bertugas.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <Field label="Nomor loket">
                <Input
                  required
                  value={draft.number}
                  onChange={(event) =>
                    updateDraft('number', event.target.value)
                  }
                  placeholder="Contoh: 01"
                />
              </Field>
              <Field label="Nama loket">
                <Input
                  required
                  value={draft.name}
                  onChange={(event) => updateDraft('name', event.target.value)}
                />
              </Field>
              <Field label="ID pegawai">
                <Input
                  required
                  value={draft.employeeId}
                  onChange={(event) =>
                    updateDraft('employeeId', event.target.value)
                  }
                  placeholder="Contoh: PGW-003"
                />
              </Field>
              <Field label="Nama pegawai">
                <Input
                  required
                  value={draft.operatorName}
                  onChange={(event) =>
                    updateDraft('operatorName', event.target.value)
                  }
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
              <Field label="Status loket">
                <select
                  value={draft.status}
                  onChange={(event) =>
                    updateDraft('status', event.target.value as CounterStatus)
                  }
                  className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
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
                {editingId ? 'Simpan Perubahan' : 'Registrasikan Loket'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus loket dipilih?</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedCounters.length} loket akan dihapus dari daftar. Aksi ini
              tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteSelected}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Hapus {selectedCounters.length} loket
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
