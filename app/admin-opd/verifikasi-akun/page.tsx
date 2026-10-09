'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import {
  SelectionActionPanel,
  SelectionCheckbox,
} from '@/components/admin/selection-controls';
import Pagination from '@/components/pagination';
import {
  EmptyState,
  Th,
  ThNumber,
  ThSelect,
  Td,
  TdNumber,
  TdSelect,
} from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';

type AdminAccount = {
  id: string;
  name: string;
  nip: string;
  email: string;
  opdId: string;
  agency: string;
  roleId: string;
  role: string;
  shiftId: string;
  shift: string;
};

const initialAccounts: AdminAccount[] = [
  {
    id: 'PGW-021',
    name: 'Nadia Puspita',
    nip: '198806152014022002',
    email: 'nadia.puspita@mpp.go.id',
    opdId: 'OPD-001',
    agency: 'Disdukcapil',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-022',
    name: 'Rizky Pratama',
    nip: '199104082020121003',
    email: 'rizky.pratama@mpp.go.id',
    opdId: 'OPD-002',
    agency: 'DPMPTSP',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-023',
    name: 'Ayu Lestari',
    nip: '199309172019032004',
    email: 'ayu.lestari@mpp.go.id',
    opdId: 'OPD-003',
    agency: 'Bapenda',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-024',
    name: 'Dimas Saputra',
    nip: '198912102017031005',
    email: 'dimas.saputra@mpp.go.id',
    opdId: 'OPD-004',
    agency: 'Dinas Kesehatan',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-025',
    name: 'Fajar Nugroho',
    nip: '199207232018021006',
    email: 'fajar.nugroho@mpp.go.id',
    opdId: 'OPD-005',
    agency: 'Dinas Sosial',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-026',
    name: 'Putri Amelia',
    nip: '199506142022012007',
    email: 'putri.amelia@mpp.go.id',
    opdId: 'OPD-006',
    agency: 'BPJS Kesehatan',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-027',
    name: 'Arief Wibowo',
    nip: '198711052015011008',
    email: 'arief.wibowo@mpp.go.id',
    opdId: 'OPD-007',
    agency: 'Kantor Imigrasi',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-028',
    name: 'Sari Wulandari',
    nip: '199008292016022009',
    email: 'sari.wulandari@mpp.go.id',
    opdId: 'OPD-008',
    agency: 'Kantor Pertanahan',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-029',
    name: 'Bima Mahendra',
    nip: '199401192021031010',
    email: 'bima.mahendra@mpp.go.id',
    opdId: 'OPD-009',
    agency: 'Samsat',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-030',
    name: 'Niken Larasati',
    nip: '199612032023022011',
    email: 'niken.larasati@mpp.go.id',
    opdId: 'OPD-010',
    agency: 'Kementerian Agama',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-031',
    name: 'Reza Firmansyah',
    nip: '199110112018011012',
    email: 'reza.firmansyah@mpp.go.id',
    opdId: 'OPD-011',
    agency: 'PLN',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-032',
    name: 'Tania Maharani',
    nip: '199707252024012013',
    email: 'tania.maharani@mpp.go.id',
    opdId: 'OPD-012',
    agency: 'PDAM',
    roleId: 'ROL-002',
    role: 'Admin OPD',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
];

type Decision = 'approved' | 'rejected';

export default function AccountVerificationPage() {
  const [accounts, setAccounts] = useState(() =>
    initialAccounts.filter((account) => account.opdId === CURRENT_ADMIN_OPD.id),
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.max(1, Math.ceil(accounts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleAccounts = accounts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectedAccounts = accounts.filter((account) =>
    selectedIds.has(account.id),
  );
  const allSelected =
    accounts.length > 0 && selectedAccounts.length === accounts.length;
  const someSelected = selectedAccounts.length > 1 && !allSelected;

  function toggleAccount(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllAccounts() {
    setSelectedIds(
      allSelected ? new Set() : new Set(accounts.map((account) => account.id)),
    );
  }

  function decideSelected(result: Decision) {
    if (selectedAccounts.length === 0) return;

    const selectedCount = selectedAccounts.length;
    const firstName = selectedAccounts[0]?.name;
    const remainingCount = accounts.length - selectedCount;
    const nextPageCount = Math.max(1, Math.ceil(remainingCount / pageSize));

    setAccounts((current) =>
      current.filter((account) => !selectedIds.has(account.id)),
    );
    setSelectedIds(new Set());
    setPage((current) => Math.min(current, nextPageCount));

    const verb = result === 'approved' ? 'disetujui' : 'ditolak';
    const description =
      selectedCount === 1
        ? `Akun ${firstName} telah ${verb}.`
        : `Keputusan diterapkan pada ${selectedCount} pengajuan akun.`;

    if (result === 'approved') {
      toast.success(
        selectedCount === 1
          ? 'Akun Admin OPD disetujui'
          : `${selectedCount} akun Admin OPD disetujui`,
        { description },
      );
      return;
    }

    toast.error(
      selectedCount === 1
        ? 'Akun Admin OPD ditolak'
        : `${selectedCount} akun Admin OPD ditolak`,
      { description },
    );
  }

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">
          Verifikasi Admin OPD
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Tinjau akun Admin OPD baru untuk {CURRENT_ADMIN_OPD.fullName}.
        </p>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar akun Admin OPD yang menunggu verifikasi"
      >
        <SelectionActionPanel
          selectedCount={selectedAccounts.length}
          itemLabel="akun"
          onClear={() => setSelectedIds(new Set())}
        >
          <button
            type="button"
            onClick={() => decideSelected('rejected')}
            className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <X size={13} aria-hidden="true" /> Tolak
          </button>
          <button
            type="button"
            onClick={() => decideSelected('approved')}
            className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-primary bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-[#1e514a]"
          >
            <Check size={13} aria-hidden="true" /> Setujui
          </button>
        </SelectionActionPanel>

        <Table className="min-w-300">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThSelect>
                <SelectionCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={accounts.length === 0}
                  onChange={toggleAllAccounts}
                  label={
                    allSelected
                      ? 'Batalkan pilihan semua akun'
                      : 'Pilih semua akun'
                  }
                />
              </ThSelect>
              <ThNumber>No.</ThNumber>
              <Th>ID pegawai</Th>
              <Th>Nama pegawai</Th>
              <Th>NIP</Th>
              <Th>Email</Th>
              <Th>OPD</Th>
              <Th>Role</Th>
              <Th>Shift</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleAccounts.length === 0 && <EmptyState colSpan={9} />}
            {visibleAccounts.map((account, index) => (
              <TableRow
                key={account.id}
                data-state={
                  selectedIds.has(account.id) ? 'selected' : undefined
                }
                className="data-[state=selected]:bg-[#eff7f4]"
              >
                <TdSelect>
                  <SelectionCheckbox
                    checked={selectedIds.has(account.id)}
                    onChange={() => toggleAccount(account.id)}
                    label={`Pilih akun ${account.name}`}
                  />
                </TdSelect>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {account.id}
                </Td>
                <Td className="min-w-48 font-medium">{account.name}</Td>
                <Td mono className="min-w-48">
                  {account.nip}
                </Td>
                <Td className="min-w-60">{account.email}</Td>
                <Td className="min-w-48">
                  <span className="block font-medium">{account.agency}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {account.opdId}
                  </span>
                </Td>
                <Td className="min-w-36">
                  <span className="block font-medium">{account.role}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {account.roleId}
                  </span>
                </Td>
                <Td className="min-w-36">
                  <span className="block font-medium">{account.shift}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {account.shiftId}
                  </span>
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={accounts.length}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </section>
    </div>
  );
}
