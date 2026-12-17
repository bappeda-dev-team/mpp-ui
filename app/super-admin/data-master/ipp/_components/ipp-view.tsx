'use client';

import {
  useEffect,
  useState,
  useTransition,
  type SubmitEvent,
} from 'react';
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
import type { CreateIppInput, Ipp } from '@/services/ipp.service';
import type { ApiResponse } from '@/types/api-response.type';

const emptyDraft: CreateIppInput = {
  kodeIpp: '',
  ipp: '',
  singkatan: '',
  kodeGerai: '',
  logoImg: '',
};

export default function IppView() {
  const [ipps, setIpps] = useState<Ipp[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<CreateIppInput>(emptyDraft);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;

    async function loadIpps() {
      try {
        const response = await fetch('/api/super-admin/ipp', {
          cache: 'no-store',
        });
        const result = (await response.json()) as ApiResponse<Ipp[]>;

        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || 'Gagal memuat data IPP.');
        }

        if (!cancelled) setIpps(result.data);
      } catch (loadError) {
        if (!cancelled) {
          setLoadError(
            loadError instanceof Error
              ? loadError.message
              : 'Gagal memuat data IPP.',
          );
        }
      }
    }

    void loadIpps();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateDraft<K extends keyof CreateIppInput>(
    field: K,
    value: CreateIppInput[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError('');
  }

  function saveIpp(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const kodeIpp = draft.kodeIpp.trim();

    if (
      ipps.some(
        (item) => item.kodeIpp.toLowerCase() === kodeIpp.toLowerCase(),
      )
    ) {
      setError('Kode IPP sudah digunakan.');
      return;
    }

    startTransition(async () => {
      const response = await fetch('/api/super-admin/ipp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_ipp: draft.kodeIpp,
          ipp: draft.ipp,
          singkatan: draft.singkatan,
          kode_gerai: draft.kodeGerai,
          logo_img: draft.logoImg,
        }),
      });
      const result = (await response.json()) as ApiResponse<Ipp>;

      if (!response.ok || !result.success || !result.data) {
        setError(result.message || 'IPP belum dapat ditambahkan.');
        return;
      }

      setIpps((current) => [result.data as Ipp, ...current]);
      setEditorOpen(false);
      toast.success('IPP berhasil ditambahkan', {
        description: `${result.data.ipp} masuk ke daftar Master IPP.`,
      });
    });
  }

  return (
    <>
      <MasterDataView
        title="Master IPP"
        description="Daftar kode dan nama seluruh perangkat daerah yang terhubung ke MPP."
        columns={['Kode IPP', 'Nama IPP', 'Kode Gerai']}
        searchPlaceholder="Cari kode, nama, atau kode gerai"
        itemLabel="IPP"
        rows={ipps.map((ipp) => ({
          id: ipp.id,
          values: [ipp.kodeIpp, ipp.ipp, ipp.kodeGerai],
        }))}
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
            <Plus size={16} aria-hidden="true" /> Tambah IPP
          </button>
        }
      />

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={saveIpp}>
            <DialogHeader>
              <DialogTitle>Tambah IPP</DialogTitle>
              <DialogDescription>
                Tambahkan perangkat daerah baru ke daftar IPP MPP.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ipp-code">Kode IPP</Label>
                <Input
                  id="ipp-code"
                  required
                  maxLength={30}
                  placeholder="Contoh: 2.12.01.02"
                  value={draft.kodeIpp}
                  onChange={(event) =>
                    updateDraft('kodeIpp', event.target.value)
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ipp-counter-code">Kode gerai</Label>
                <Input
                  id="ipp-counter-code"
                  required
                  maxLength={20}
                  placeholder="Contoh: DK"
                  value={draft.kodeGerai}
                  onChange={(event) =>
                    updateDraft('kodeGerai', event.target.value)
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ipp-name">Nama IPP</Label>
                <Input
                  id="ipp-name"
                  required
                  maxLength={150}
                  placeholder="Masukkan nama perangkat daerah"
                  value={draft.ipp}
                  onChange={(event) => updateDraft('ipp', event.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ipp-abbreviation">Singkatan</Label>
                <Input
                  id="ipp-abbreviation"
                  required
                  maxLength={50}
                  placeholder="Contoh: Dukcapil"
                  value={draft.singkatan}
                  onChange={(event) =>
                    updateDraft('singkatan', event.target.value)
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ipp-logo-url">URL logo (opsional)</Label>
                <Input
                  id="ipp-logo-url"
                  type="url"
                  placeholder="https://contoh.go.id/logo.png"
                  value={draft.logoImg ?? ''}
                  onChange={(event) =>
                    updateDraft('logoImg', event.target.value)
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
                disabled={isPending}
                className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? 'Menyimpan...' : 'Simpan IPP'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
