'use client';

import { useState, type SubmitEvent } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import MasterDataView from '@/components/admin/master-data-view';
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
import { masterOpds } from '@/lib/service-types';

type EmployeeRow = { id: string; values: string[] };
type EmployeeRole = 'Operator' | 'Admin IPP';
type EmployeeDraft = {
  name: string;
  nip: string;
  email: string;
  opdId: string;
  role: EmployeeRole;
};

const emptyDraft: EmployeeDraft = {
  name: '',
  nip: '',
  email: '',
  opdId: masterOpds[0]?.id ?? '',
  role: 'Operator',
};

export default function PegawaiView({
  initialRows,
}: {
  initialRows: EmployeeRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<EmployeeDraft>(emptyDraft);
  const [error, setError] = useState('');

  function updateDraft<K extends keyof EmployeeDraft>(
    field: K,
    value: EmployeeDraft[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError('');
  }

  function saveEmployee(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim().replace(/\s+/g, ' ');
    const nip = draft.nip.trim();
    const email = draft.email.trim().toLowerCase();
    const selectedOpd = masterOpds.find((opd) => opd.id === draft.opdId);

    if (!name || !/^[0-9]{18}$/.test(nip) || !email || !selectedOpd) {
      setError('Lengkapi nama, NIP 18 angka, email, dan IPP pegawai.');
      return;
    }
    if (rows.some((row) => row.values[1] === nip)) {
      setError('NIP sudah digunakan oleh pegawai lain.');
      return;
    }
    if (rows.some((row) => row.values[2].toLowerCase() === email)) {
      setError('Email sudah digunakan oleh pegawai lain.');
      return;
    }

    setRows((current) => [
      {
        id: crypto.randomUUID(),
        values: [name, nip, email, selectedOpd.name, draft.role],
      },
      ...current,
    ]);
    setEditorOpen(false);
    toast.success('Pegawai berhasil ditambahkan', {
      description: `${name} masuk ke daftar Master Pegawai ${selectedOpd.name}.`,
    });
  }

  return (
    <>
      <MasterDataView
        title="Master Pegawai"
        description="Daftar identitas, role, dan IPP pegawai yang mengoperasikan sistem MPP."
        columns={['Nama pegawai', 'NIP', 'Email', 'IPP', 'Role']}
        rows={rows}
        searchPlaceholder="Cari nama, NIP, email, IPP, atau role"
        headerAction={
          <button
            type="button"
            onClick={() => {
              setDraft(emptyDraft);
              setError('');
              setEditorOpen(true);
            }}
            className="interactive inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
          >
            <Plus size={16} aria-hidden="true" /> Tambah Pegawai
          </button>
        }
      />

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={saveEmployee}>
            <DialogHeader>
              <DialogTitle>Tambah Pegawai</DialogTitle>
              <DialogDescription>
                Tambahkan pegawai baru dan tetapkan IPP serta role aksesnya.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="employee-name">Nama pegawai</Label>
                <Input
                  id="employee-name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Masukkan nama lengkap"
                  value={draft.name}
                  onChange={(event) => updateDraft('name', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="employee-nip">NIP</Label>
                <Input
                  id="employee-nip"
                  required
                  inputMode="numeric"
                  minLength={18}
                  maxLength={18}
                  pattern="[0-9]{18}"
                  title="NIP harus terdiri dari 18 angka"
                  placeholder="18 angka"
                  value={draft.nip}
                  onChange={(event) => updateDraft('nip', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="employee-email">Email</Label>
                <Input
                  id="employee-email"
                  required
                  type="email"
                  maxLength={120}
                  autoComplete="email"
                  placeholder="nama@mpp.go.id"
                  value={draft.email}
                  onChange={(event) => updateDraft('email', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="employee-opd">IPP</Label>
                <select
                  id="employee-opd"
                  required
                  value={draft.opdId}
                  onChange={(event) => updateDraft('opdId', event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {masterOpds.map((opd) => (
                    <option key={opd.id} value={opd.id}>
                      {opd.id} — {opd.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="employee-role">Role</Label>
                <select
                  id="employee-role"
                  required
                  value={draft.role}
                  onChange={(event) =>
                    updateDraft('role', event.target.value as EmployeeRole)
                  }
                  className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="Operator">Operator</option>
                  <option value="Admin IPP">Admin IPP</option>
                </select>
              </div>
              {error && (
                <p
                  role="alert"
                  className="text-xs text-destructive sm:col-span-2"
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
                Simpan Pegawai
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
