'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { ArrowUpRight, Pencil, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useServiceTypes } from '@/hooks/use-service-types';
import { masterOpds, type ServiceType } from '@/lib/service-types';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import type { AdminWorkspace } from './sidebar-items';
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
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';

const emptyDraft = { opdId: '', code: '', name: '' };
const selectClass =
  'h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50 disabled:bg-muted disabled:text-muted-foreground';

export default function MasterServiceTypesView({
  workspace,
}: {
  workspace: AdminWorkspace;
}) {
  const router = useRouter();
  const { serviceTypes, saveServiceType } = useServiceTypes();
  const isAdminOpd = workspace === 'admin-opd';
  const listHref = `/${workspace}/data-master/jenis-layanan`;
  const [query, setQuery] = useState('');
  const [opdFilter, setOpdFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState('');
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = serviceTypes.filter(
    (item) =>
      (isAdminOpd
        ? item.opdId === CURRENT_ADMIN_OPD.id
        : !opdFilter || item.opdId === opdFilter) &&
      (isAdminOpd
        ? [item.name]
        : [
            item.id,
            item.code,
            item.name,
            item.opdId,
            masterOpds.find((opd) => opd.id === item.opdId)?.name ?? '',
          ]
      ).some((value) => value.toLowerCase().includes(normalizedQuery)),
  );
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / pageSize)),
  );
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function openEditor(item?: ServiceType) {
    setEditingId(item?.id ?? null);
    setDraft(
      item
        ? { opdId: item.opdId, code: item.code, name: item.name }
        : { ...emptyDraft, opdId: isAdminOpd ? CURRENT_ADMIN_OPD.id : '' },
    );
    setError('');
    setEditorOpen(true);
  }

  function updateDraft(field: keyof typeof emptyDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError('');
  }

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = draft.code.trim().toUpperCase();
    const name = draft.name.trim().replace(/\s+/g, ' ');
    if (
      !code ||
      !name ||
      !masterOpds.some((opd) => opd.id === draft.opdId) ||
      (isAdminOpd && draft.opdId !== CURRENT_ADMIN_OPD.id)
    ) {
      setError(
        isAdminOpd
          ? 'Isi kode dan nama jenis layanan.'
          : 'Pilih IPP serta isi kode dan nama jenis layanan.',
      );
      return;
    }
    const others = serviceTypes.filter((item) => item.id !== editingId);
    if (others.some((item) => item.code.toLowerCase() === code.toLowerCase())) {
      setError('Kode layanan sudah digunakan. Gunakan kode lain.');
      return;
    }
    if (
      others.some(
        (item) =>
          item.opdId === draft.opdId &&
          item.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setError('Nama jenis layanan sudah terdaftar untuk IPP ini.');
      return;
    }
    try {
      saveServiceType({
        id: editingId ?? `JL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        opdId: draft.opdId,
        code,
        name,
      });
    } catch {
      setError(
        'Data belum tersimpan. Pastikan kode dan nama tidak duplikat serta penyimpanan browser diizinkan.',
      );
      return;
    }
    setQuery('');
    const scopedCount = isAdminOpd
      ? serviceTypes.filter((item) => item.opdId === CURRENT_ADMIN_OPD.id)
          .length
      : serviceTypes.length;
    setPage(editingId ? currentPage : Math.ceil((scopedCount + 1) / pageSize));
    setEditorOpen(false);
    toast.success(
      editingId
        ? 'Jenis layanan berhasil diubah'
        : 'Jenis layanan berhasil ditambahkan',
      {
        description: `${name} tersedia sebagai pilihan layanan untuk IPP terkait.`,
      },
    );
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            Master Jenis Layanan
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {isAdminOpd
              ? `Kelola jenis layanan ${CURRENT_ADMIN_OPD.name} sebagai acuan saat menambahkan layanan.`
              : 'Kelola jenis layanan tiap IPP sebagai acuan saat menambahkan layanan.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="interactive inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
        >
          <Plus size={16} aria-hidden="true" /> Tambah Jenis Layanan
        </button>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar jenis layanan"
      >
        <div className="flex flex-wrap gap-3 border-b border-border bg-[#f7f8fa] px-4 py-3">
          <div className="relative min-w-56 flex-1 sm:max-w-md">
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
                setPage(1);
              }}
              placeholder={
                isAdminOpd
                  ? 'Cari jenis layanan'
                  : 'Cari jenis layanan, kode, atau IPP'
              }
              aria-label="Cari jenis layanan"
              className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
          {!isAdminOpd && (
            <select
              value={opdFilter}
              onChange={(event) => {
                setOpdFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter IPP"
              className="h-9 min-w-44 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="">Semua IPP</option>
              {masterOpds.map((opd) => (
                <option key={opd.id} value={opd.id}>
                  {opd.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNumber>No.</ThNumber>
              {!isAdminOpd && <Th>ID jenis layanan</Th>}
              {!isAdminOpd && <Th>IPP</Th>}
              {!isAdminOpd && <Th>Kode layanan</Th>}
              <Th>Nama jenis layanan</Th>
              <Th>Aksi</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 && (
              <EmptyState colSpan={isAdminOpd ? 3 : 6} />
            )}
            {visible.map((item, index) => (
              <TableRow
                key={item.id}
                onClick={() => router.push(`${listHref}/${item.id}`)}
                className="cursor-pointer hover:bg-[#eff7f4] focus-within:bg-[#eff7f4]"
              >
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                {!isAdminOpd && <Td mono>{item.id}</Td>}
                {!isAdminOpd && (
                  <Td className="min-w-40">
                    <span className="block font-medium">
                      {masterOpds.find((opd) => opd.id === item.opdId)?.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                      {item.opdId}
                    </span>
                  </Td>
                )}
                {!isAdminOpd && <Td mono>{item.code}</Td>}
                <Td className="min-w-52 font-medium">{item.name}</Td>
                <Td className="whitespace-nowrap">
                  <Link
                    href={`${listHref}/${item.id}`}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Lihat detail jenis layanan ${item.name}`}
                    className="interactive mr-2 inline-flex h-8 items-center gap-1.5 rounded-md border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-[#edf5f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Detail <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEditor(item);
                    }}
                    aria-label={`Ubah ${item.name}`}
                    className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold text-primary hover:bg-muted"
                  >
                    <Pencil size={13} aria-hidden="true" /> Ubah
                  </button>
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(value) => {
            setPageSize(value);
            setPage(1);
          }}
        />
      </section>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={save}>
            <DialogHeader>
              <DialogTitle>
                {editingId ? 'Ubah Jenis Layanan' : 'Tambah Jenis Layanan'}
              </DialogTitle>
              <DialogDescription>
                {isAdminOpd
                  ? `Isi kode dan nama jenis layanan untuk ${CURRENT_ADMIN_OPD.name}.`
                  : 'Isi IPP, kode layanan, dan nama jenis layanan.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-5">
              {!isAdminOpd && (
                <div className="space-y-1.5">
                  <Label htmlFor="service-type-opd">IPP</Label>
                  <select
                    id="service-type-opd"
                    required
                    disabled={Boolean(editingId)}
                    value={draft.opdId}
                    onChange={(event) =>
                      updateDraft('opdId', event.target.value)
                    }
                    className={selectClass}
                  >
                    <option value="">Pilih IPP</option>
                    {masterOpds.map((opd) => (
                      <option key={opd.id} value={opd.id}>
                        {opd.name} — {opd.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="service-type-code">Kode layanan</Label>
                <Input
                  id="service-type-code"
                  required
                  maxLength={30}
                  value={draft.code}
                  onChange={(event) => updateDraft('code', event.target.value)}
                  placeholder="Contoh: ADM-004"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="service-type-name">Nama jenis layanan</Label>
                <Input
                  id="service-type-name"
                  required
                  maxLength={150}
                  value={draft.name}
                  onChange={(event) => updateDraft('name', event.target.value)}
                  placeholder="Contoh: Pencatatan Sipil"
                />
              </div>
              {error && (
                <p role="alert" className="text-xs text-destructive">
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
                Simpan Jenis Layanan
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
