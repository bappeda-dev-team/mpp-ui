'use client';

import { useEffect, useState, type SubmitEvent } from 'react';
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
import type { ApiResponse } from '@/types/api-response.type';
import type { Ipp } from '@/services/ipp.service';
import type { Pegawai } from '@/types/pegawai.type';

type EmployeeRow = { id: string; values: string[] };
type EmployeeDraft = {
  name: string;
  nip: string;
  email: string;
  password: string;
  kodeIpp: string;
};

const emptyDraft: EmployeeDraft = {
  name: '',
  nip: '',
  email: '',
  password: '',
  kodeIpp: '',
};

export default function PegawaiView() {
  const [rows, setRows] = useState<EmployeeRow[]>([]);
  const [ipps, setIpps] = useState<Ipp[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<EmployeeDraft>(emptyDraft);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadPegawai() {
      try {
        const [pegawaiResponse, ippResponse] = await Promise.all([
          fetch('/api/super-admin/pegawai', { cache: 'no-store' }),
          fetch('/api/super-admin/ipp', { cache: 'no-store' }),
        ]);
        const result = (await pegawaiResponse.json()) as ApiResponse<Pegawai[]>;
        const ippResult = (await ippResponse.json()) as ApiResponse<Ipp[]>;

        if (
          !pegawaiResponse.ok ||
          !result.success ||
          !Array.isArray(result.data)
        ) {
          throw new Error(result.message || 'Gagal memuat data pegawai.');
        }
        if (!ippResponse.ok || !ippResult.success || !Array.isArray(ippResult.data)) {
          throw new Error(ippResult.message || 'Gagal memuat data IPP.');
        }

        if (!cancelled) {
          setIpps(ippResult.data);
          const rowsWithDecryptedNip = await Promise.all(
            result.data.map(async (pegawai) => {
              let nip = '—';
              let email = pegawai.email ?? '—';
              try {
                const [decryptResponse, hashResponse] = await Promise.all([
                  fetch('/api/super-admin/decrypt', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nip: pegawai.nip }),
                  }),
                  pegawai.email?.startsWith('h1:')
                    ? fetch('/api/super-admin/hash-read', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ hash: pegawai.email }),
                      })
                    : null,
                ]);
                const decryptResult = (await decryptResponse.json()) as ApiResponse<string>;
                if (decryptResponse.ok && decryptResult.success && decryptResult.data) {
                  nip = decryptResult.data;
                }
                if (hashResponse) {
                  const hashResult = (await hashResponse.json()) as ApiResponse<string>;
                  if (hashResponse.ok && hashResult.success && hashResult.data) {
                    email = hashResult.data;
                  }
                }
              } catch {
                // Keep the row visible when a single NIP cannot be decrypted.
              }

              return {
                id: pegawai.id,
                values: [
                  pegawai.nama,
                  nip,
                  email,
                  pegawai.ipp,
                  pegawai.role === 'admin_ipp' ? 'Admin IPP' : pegawai.role,
                ],
              };
            }),
          );

          if (!cancelled) setRows(rowsWithDecryptedNip);
        }
      } catch (loadError) {
        if (!cancelled) {
          setLoadError(
            loadError instanceof Error
              ? loadError.message
              : 'Gagal memuat data pegawai.',
          );
        }
      }
    }

    void loadPegawai();

    return () => {
      cancelled = true;
    };
  }, []);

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
    const selectedIpp = ipps.find((ipp) => ipp.kodeIpp === draft.kodeIpp);

    if (
      !name ||
      !/^[0-9]{18}$/.test(nip) ||
      !email ||
      !draft.password ||
      !selectedIpp
    ) {
      setError('Lengkapi nama, NIP 18 angka, email, password, dan IPP pegawai.');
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

    void (async () => {
      try {
        const response = await fetch('/api/super-admin/pegawai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama: name,
            email,
            nip,
            password: draft.password,
            kode_ipp: selectedIpp.kodeIpp,
          }),
        });
        const result = (await response.json()) as ApiResponse<{
          nama: string;
          email: string;
          role: string;
          namaIpp: string;
        }>;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || 'Pegawai belum dapat ditambahkan.');
        }
        const createdPegawai = result.data;

        setRows((current) => [
          {
            id: crypto.randomUUID(),
            values: [
              createdPegawai.nama,
              nip,
              createdPegawai.email,
              createdPegawai.namaIpp,
              'Admin IPP',
            ],
          },
          ...current,
        ]);
        setEditorOpen(false);
        toast.success('Pegawai berhasil ditambahkan', {
          description: `${createdPegawai.nama} masuk ke daftar Master Pegawai.`,
        });
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : 'Pegawai belum dapat ditambahkan.',
        );
      }
    })();
  }

  return (
    <>
      <MasterDataView
        title="Master Pegawai"
        description="Daftar identitas, role, dan IPP pegawai yang mengoperasikan sistem MPP."
        columns={['Nama pegawai', 'NIP', 'Email', 'IPP', 'Role']}
        rows={rows}
        searchPlaceholder="Cari nama, NIP, email, IPP, atau role"
        searchAction={
          loadError ? (
            <span className="text-xs text-destructive" role="alert">
              {loadError}
            </span>
          ) : undefined
        }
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
                <Label htmlFor="employee-password">Password</Label>
                <Input
                  id="employee-password"
                  required
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  value={draft.password}
                  onChange={(event) =>
                    updateDraft('password', event.target.value)
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="employee-ipp">IPP</Label>
                <select
                  id="employee-ipp"
                  required
                  value={draft.kodeIpp}
                  onChange={(event) =>
                    updateDraft('kodeIpp', event.target.value)
                  }
                  className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Pilih IPP</option>
                  {ipps.map((ipp) => (
                    <option key={ipp.id} value={ipp.kodeIpp}>
                      {ipp.kodeIpp} — {ipp.ipp}
                    </option>
                  ))}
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
