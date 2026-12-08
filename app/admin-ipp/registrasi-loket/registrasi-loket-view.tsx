'use client';

import { useState, useTransition, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/admin/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/admin/ui/dialog';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import Pagination from '@/components/pagination';
import {
  EmptyState,
  Td,
  TdNumber,
  Th,
  ThNumber,
} from '@/components/table-primitives';
import type { Loket } from '@/services/loket.service';
import { createLoketAction } from './actions';

function showUnavailable() {
  toast.info('fitur belum berfungsi', { id: 'loket-unavailable' });
}

export default function RegistrasiLoketView({
  lokets,
  loadError,
  gerai,
}: {
  lokets: Loket[];
  loadError?: string;
  gerai?: { kodeGerai: string; namaIpp: string };
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isSaving, startSaving] = useTransition();
  const [isRefreshing, startRefresh] = useTransition();

  const normalizedQuery = query.trim().toLowerCase();
  const filteredLokets = lokets.filter((loket) =>
    [loket.loketId, loket.nomorLoket, loket.namaIpp, loket.kodeGerai].some(
      (value) => value.toLowerCase().includes(normalizedQuery),
    ),
  );
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filteredLokets.length / pageSize)),
  );
  const firstIndex = (currentPage - 1) * pageSize;
  const visibleLokets = filteredLokets.slice(firstIndex, firstIndex + pageSize);

  function saveLoket(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = new FormData(event.currentTarget);
    setSaveError('');
    startSaving(async () => {
      try {
        const result = await createLoketAction({
          nomor_loket: form.get('nomor_loket'),
        });
        if (result.error) {
          setSaveError(result.error);
          return;
        }
        setEditorOpen(false);
        toast.success('Loket berhasil ditambahkan.');
      } catch {
        setSaveError('Gagal menambah loket. Silakan coba lagi.');
      }
    });
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">
          Registrasi Loket
        </h1>
        <Dialog
          open={editorOpen}
          onOpenChange={(open) => {
            if (isSaving) return;
            if (open) setSaveError('');
            setEditorOpen(open);
          }}
        >
          <DialogTrigger render={<Button size="lg" />}>
            <Plus aria-hidden="true" /> Tambah Loket
          </DialogTrigger>
          <DialogContent showCloseButton={!isSaving}>
            <form onSubmit={saveLoket} className="space-y-4">
              <DialogHeader>
                <DialogTitle>Tambah Loket</DialogTitle>
                <DialogDescription>
                  Isi nomor loket pelayanan untuk gerai akun Anda.
                </DialogDescription>
              </DialogHeader>
              <fieldset disabled={isSaving} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="kode-gerai">Kode gerai</Label>
                  <Input
                    id="kode-gerai"
                    disabled
                    value={gerai?.kodeGerai ?? 'Mengikuti akun'}
                    aria-describedby={
                      gerai?.namaIpp ? 'kode-gerai-ipp' : undefined
                    }
                    className="disabled:bg-muted disabled:opacity-100"
                  />
                  {gerai?.namaIpp && (
                    <p
                      id="kode-gerai-ipp"
                      className="text-xs text-muted-foreground"
                    >
                      {gerai.namaIpp}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nomor-loket">Nomor loket</Label>
                  <Input id="nomor-loket" name="nomor_loket" required />
                </div>
              </fieldset>
              {saveError && (
                <p role="alert" className="text-sm text-destructive">
                  {saveError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => setEditorOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Menyimpan…' : 'Simpan Loket'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {loadError ? (
        <div className="space-y-3 rounded-xl border border-table-nav-border bg-white px-5 py-6 text-sm">
          <p role="alert" className="text-destructive">
            {loadError}
          </p>
          <Button
            variant="outline"
            disabled={isRefreshing}
            onClick={() => startRefresh(() => router.refresh())}
          >
            {isRefreshing ? 'Memuat…' : 'Coba lagi'}
          </Button>
        </div>
      ) : (
        <section
          className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
          aria-label="Daftar loket pelayanan"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[#f7f8fa] px-4 py-3">
            <div className="relative w-full sm:max-w-md">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari loket, gerai, atau IPP"
                className="h-9 bg-white pl-9"
                aria-label="Cari registrasi loket"
              />
            </div>
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {filteredLokets.length} loket
            </span>
          </div>

          <Table className="min-w-120">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <ThNumber>No.</ThNumber>
                <Th>Nomor loket</Th>
                <Th>Kode gerai</Th>
                <Th>IPP</Th>
                <Th className="w-px text-center">Aksi</Th>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleLokets.length === 0 && <EmptyState colSpan={5} />}
              {visibleLokets.map((loket, index) => (
                <TableRow key={loket.loketId}>
                  <TdNumber>{firstIndex + index + 1}</TdNumber>
                  <Td mono className="font-semibold">
                    {loket.nomorLoket}
                  </Td>
                  <Td>{loket.kodeGerai}</Td>
                  <Td className="whitespace-normal">{loket.namaIpp}</Td>
                  <Td className="w-px text-center">
                    <div className="inline-flex flex-col gap-1 align-middle">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label={`Edit loket ${loket.nomorLoket}`}
                        onClick={showUnavailable}
                      >
                        <Pencil aria-hidden="true" /> Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        aria-label={`Hapus loket ${loket.nomorLoket}`}
                        onClick={showUnavailable}
                      >
                        <Trash2 aria-hidden="true" /> Hapus
                      </Button>
                    </div>
                  </Td>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination
            page={currentPage}
            pageSize={pageSize}
            total={filteredLokets.length}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </section>
      )}
    </div>
  );
}
