'use client';

import { useState, useTransition, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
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
import type { PegawaiIdentity } from '@/services/pegawai-identitas.service';
import { createPegawaiAction } from './actions';

type EmployeeDraft = {
  name: string;
  nip: string;
  email: string;
  password: string;
};

const emptyDraft: EmployeeDraft = {
  name: '',
  nip: '',
  email: '',
  password: '',
};

export default function PegawaiView({
  pegawai,
  namaIpp,
}: {
  pegawai: PegawaiIdentity[];
  namaIpp: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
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

    if (!name || !/^[0-9]{18}$/.test(nip) || !email || !draft.password) {
      setError('Lengkapi nama, NIP 18 angka, email, dan password pegawai.');
      return;
    }
    if (pegawai.some((item) => item.nip === nip)) {
      setError('NIP sudah digunakan oleh pegawai lain.');
      return;
    }
    if (pegawai.some((item) => item.email?.toLowerCase() === email)) {
      setError('Email sudah digunakan oleh pegawai lain.');
      return;
    }

    startTransition(async () => {
      try {
        const result = await createPegawaiAction({
          nama: name,
          nip,
          email,
          password: draft.password,
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        setEditorOpen(false);
        setDraft(emptyDraft);
        toast.success('Pegawai berhasil ditambahkan');
        router.refresh();
      } catch {
        setError('Gagal menghubungi server. Coba lagi.');
      }
    });
  }

  return (
    <>
      <MasterDataView
        title="Master Pegawai"
        description={`Daftar identitas dan role pegawai ${namaIpp} yang mengoperasikan sistem MPP.`}
        columns={['Nama pegawai', 'NIP', 'Email', 'Role']}
        rows={pegawai.map((item) => ({
          id: item.id,
          values: [item.nama, item.nip || '—', item.email || '—', item.role],
        }))}
        searchPlaceholder="Cari nama, NIP, email, atau role"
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
                Pegawai baru akan tercatat di {namaIpp}.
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
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="employee-password">Password</Label>
                <Input
                  id="employee-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={draft.password}
                  onChange={(event) =>
                    updateDraft('password', event.target.value)
                  }
                />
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
                disabled={isPending}
                className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
              >
                {isPending ? 'Menyimpan...' : 'Simpan Pegawai'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
