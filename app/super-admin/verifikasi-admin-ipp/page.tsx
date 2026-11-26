'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import Pagination from '@/components/pagination';
import {
  EmptyState,
  Th,
  ThNumber,
  Td,
  TdNumber,
} from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/admin/ui/dialog';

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
    opdId: 'IPP-001',
    agency: 'Disdukcapil',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-022',
    name: 'Rizky Pratama',
    nip: '199104082020121003',
    email: 'rizky.pratama@mpp.go.id',
    opdId: 'IPP-002',
    agency: 'DPMPTSP',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-023',
    name: 'Ayu Lestari',
    nip: '199309172019032004',
    email: 'ayu.lestari@mpp.go.id',
    opdId: 'IPP-003',
    agency: 'Bapenda',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-024',
    name: 'Dimas Saputra',
    nip: '198912102017031005',
    email: 'dimas.saputra@mpp.go.id',
    opdId: 'IPP-004',
    agency: 'Dinas Kesehatan',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-025',
    name: 'Fajar Nugroho',
    nip: '199207232018021006',
    email: 'fajar.nugroho@mpp.go.id',
    opdId: 'IPP-005',
    agency: 'Dinas Sosial',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-026',
    name: 'Putri Amelia',
    nip: '199506142022012007',
    email: 'putri.amelia@mpp.go.id',
    opdId: 'IPP-006',
    agency: 'BPJS Kesehatan',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-027',
    name: 'Arief Wibowo',
    nip: '198711052015011008',
    email: 'arief.wibowo@mpp.go.id',
    opdId: 'IPP-007',
    agency: 'Kantor Imigrasi',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-028',
    name: 'Sari Wulandari',
    nip: '199008292016022009',
    email: 'sari.wulandari@mpp.go.id',
    opdId: 'IPP-008',
    agency: 'Kantor Pertanahan',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-029',
    name: 'Bima Mahendra',
    nip: '199401192021031010',
    email: 'bima.mahendra@mpp.go.id',
    opdId: 'IPP-009',
    agency: 'Samsat',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-030',
    name: 'Niken Larasati',
    nip: '199612032023022011',
    email: 'niken.larasati@mpp.go.id',
    opdId: 'IPP-010',
    agency: 'Kementerian Agama',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
  {
    id: 'PGW-031',
    name: 'Reza Firmansyah',
    nip: '199110112018011012',
    email: 'reza.firmansyah@mpp.go.id',
    opdId: 'IPP-011',
    agency: 'PLN',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-001',
    shift: 'Shift Pagi',
  },
  {
    id: 'PGW-032',
    name: 'Tania Maharani',
    nip: '199707252024012013',
    email: 'tania.maharani@mpp.go.id',
    opdId: 'IPP-012',
    agency: 'PDAM',
    roleId: 'ROL-002',
    role: 'Admin IPP',
    shiftId: 'SHF-002',
    shift: 'Shift Siang',
  },
];

type Decision = 'approved' | 'rejected';
type PendingDecision = { account: AdminAccount; result: Decision };

export default function AdminIppVerificationPage() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pendingDecision, setPendingDecision] =
    useState<PendingDecision | null>(null);
  const pageCount = Math.max(1, Math.ceil(accounts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleAccounts = accounts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  function decideAccount(account: AdminAccount, result: Decision) {
    const remainingCount = accounts.length - 1;
    const nextPageCount = Math.max(1, Math.ceil(remainingCount / pageSize));

    setAccounts((current) => current.filter((item) => item.id !== account.id));
    setPage((current) => Math.min(current, nextPageCount));

    const verb = result === 'approved' ? 'disetujui' : 'ditolak';
    const description = `Akun ${account.name} telah ${verb}.`;

    if (result === 'approved') {
      toast.success('Akun Admin IPP disetujui', { description });
      return;
    }

    toast.error('Akun Admin IPP ditolak', { description });
  }

  const accountToVerify = pendingDecision?.account;
  const pendingResult = pendingDecision?.result;
  const isApproval = pendingResult === 'approved';

  function confirmDecision() {
    if (!pendingDecision) return;

    decideAccount(pendingDecision.account, pendingDecision.result);
    setPendingDecision(null);
  }

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">
          Verifikasi Admin IPP
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Tinjau akun Admin IPP baru dari seluruh IPP.
        </p>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar akun Admin IPP yang menunggu verifikasi"
      >
        <Table className="min-w-300">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNumber>No.</ThNumber>
              <Th className="w-48 min-w-48 text-center">Aksi</Th>
              <Th>ID pegawai</Th>
              <Th>Nama pegawai</Th>
              <Th>NIP</Th>
              <Th>Email</Th>
              <Th>IPP</Th>
              <Th>Role</Th>
              <Th>Shift</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleAccounts.length === 0 && <EmptyState colSpan={9} />}
            {visibleAccounts.map((account, index) => (
              <TableRow key={account.id}>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDecision({ account, result: 'approved' })
                      }
                      aria-label={`Setujui akun ${account.name}`}
                      className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-primary bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-[#1e514a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <Check size={13} aria-hidden="true" /> Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDecision({ account, result: 'rejected' })
                      }
                      aria-label={`Tolak akun ${account.name}`}
                      className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    >
                      <X size={13} aria-hidden="true" /> Tolak
                    </button>
                  </div>
                </Td>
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

      <Dialog
        open={Boolean(pendingDecision)}
        onOpenChange={(open) => {
          if (!open) setPendingDecision(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {isApproval ? 'Setujui akun Admin IPP?' : 'Tolak akun Admin IPP?'}
            </DialogTitle>
            <DialogDescription>
              {isApproval
                ? 'Pastikan data akun berikut sudah benar sebelum memberi akses Admin IPP.'
                : 'Pastikan akun berikut memang tidak dapat diproses sebelum menolaknya.'}
            </DialogDescription>
          </DialogHeader>

          {accountToVerify && (
            <dl className="grid gap-3 rounded-lg border border-border bg-muted/40 p-4 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">
                  Pegawai
                </dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {accountToVerify.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  NIP
                </dt>
                <dd className="mt-1 font-mono text-foreground">
                  {accountToVerify.nip}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Email
                </dt>
                <dd className="mt-1 break-all text-foreground">
                  {accountToVerify.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  IPP
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {accountToVerify.agency}{' '}
                  <span className="font-mono text-xs text-muted-foreground">
                    {accountToVerify.opdId}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Role dan shift
                </dt>
                <dd className="mt-1 text-foreground">
                  {accountToVerify.role} · {accountToVerify.shift}
                </dd>
              </div>
            </dl>
          )}

          <DialogFooter>
            <button
              type="button"
              onClick={() => setPendingDecision(null)}
              className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={confirmDecision}
              className={
                isApproval
                  ? 'interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]'
                  : 'interactive h-9 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700'
              }
            >
              {isApproval ? 'Ya, setujui akun' : 'Ya, tolak akun'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
