'use client';

import { useState, type SubmitEvent } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import Pagination from '@/components/pagination';
import { Th, ThNum, Td } from '@/components/table-primitives';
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

const initialRoles = [
  { id: 'super-admin', name: 'Super Admin' },
  { id: 'admin-ipp', name: 'Admin IPP' },
  { id: 'operator', name: 'Operator' },
];

function normalizeRoleName(name: string) {
  return name.trim().replace(/\s+/g, ' ');
}

export default function MasterRoleView() {
  const [roles, setRoles] = useState(initialRoles);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const visibleRoles = roles.slice((page - 1) * pageSize, page * pageSize);

  function saveRole(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = normalizeRoleName(name);

    if (!normalizedName) {
      setError('Nama role wajib diisi.');
      return;
    }

    if (
      roles.some(
        (role) => role.name.toLowerCase() === normalizedName.toLowerCase(),
      )
    ) {
      setError('Nama role sudah digunakan. Gunakan nama lain.');
      return;
    }

    const newRole = { id: crypto.randomUUID(), name: normalizedName };
    setRoles((current) => [...current, newRole]);
    setPage(Math.ceil((roles.length + 1) / pageSize));
    setEditorOpen(false);
    toast.success('Role berhasil ditambahkan', {
      description: `${normalizedName} masuk ke daftar role.`,
    });
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            Master Role
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Daftar role formal untuk pegawai yang mengoperasikan sistem MPP.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setName('');
            setError('');
            setEditorOpen(true);
          }}
          className="interactive inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
        >
          <Plus size={16} aria-hidden="true" /> Tambah Role
        </button>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar Master Role"
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNum className="w-16">No.</ThNum>
              <Th>Nama role</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRoles.map((role, index) => (
              <TableRow key={role.id}>
                <Td mono className="text-center">
                  {(page - 1) * pageSize + index + 1}
                </Td>
                <Td className="font-medium">{role.name}</Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination
          page={page}
          pageSize={pageSize}
          total={roles.length}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </section>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent>
          <form onSubmit={saveRole}>
            <DialogHeader>
              <DialogTitle>Tambah Role</DialogTitle>
              <DialogDescription>
                Masukkan nama role baru untuk pegawai di sistem MPP.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5 py-5">
              <Label htmlFor="role-name">Nama role</Label>
              <Input
                id="role-name"
                name="roleName"
                required
                maxLength={100}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError('');
                }}
                placeholder="Contoh: Supervisor"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'role-name-error' : undefined}
              />
              {error && (
                <p
                  id="role-name-error"
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {error}
                </p>
              )}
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
                Simpan Role
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
