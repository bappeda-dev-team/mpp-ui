'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, Pencil, Plus, Search } from 'lucide-react';
import Pagination from '@/components/pagination';
import {
  EmptyState,
  Td,
  TdNumber,
  Th,
  ThNumber,
} from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import type { JenisLayananByIpp } from '@/services/jenis-layanan.service';
import JenisLayananForm from './master-jenis-layanan-form';

export default function JenisLayananView({
  items,
  kodeIpp,
  ippName,
  onRefresh,
}: {
  items: JenisLayananByIpp[];
  kodeIpp: string;
  ippName: string;
  onRefresh?: () => void;
}) {
  const router = useRouter();
  const listHref = '/admin-ipp/data-master/jenis-layanan';
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [createKey, setCreateKey] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = items.filter((item) =>
    [item.id, item.jenisLayanan].some((value) =>
      value.toLowerCase().includes(normalizedQuery),
    ),
  );
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / pageSize)),
  );
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function openEditor(item?: JenisLayananByIpp) {
    setEditingId(item?.id ?? null);
    setEditorKey((key) => key + 1);
    setEditorOpen(true);
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            Master Jenis Layanan
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {`Kelola jenis layanan ${ippName} sebagai acuan saat menambahkan layanan.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreateKey((key) => key + 1);
            setCreateOpen(true);
          }}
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
              placeholder="Cari jenis layanan atau ID"
              aria-label="Cari jenis layanan"
              className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNumber>No.</ThNumber>
              <Th>ID jenis layanan</Th>
              <Th>Nama jenis layanan</Th>
              <Th>Aksi</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 && <EmptyState colSpan={4} />}
            {visible.map((item, index) => (
              <TableRow
                key={item.id}
                onClick={() => router.push(`${listHref}/${item.id}`)}
                className="cursor-pointer hover:bg-[#eff7f4] focus-within:bg-[#eff7f4]"
              >
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono>{item.id}</Td>
                <Td className="min-w-52 font-medium">{item.jenisLayanan}</Td>
                <Td className="whitespace-nowrap">
                  <Link
                    href={`${listHref}/${item.id}`}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Lihat detail jenis layanan ${item.jenisLayanan}`}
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
                    aria-label={`Ubah ${item.jenisLayanan}`}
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

      <JenisLayananForm
        key={createKey}
        kodeIpp={kodeIpp}
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={onRefresh}
      />
      {editingId && (
        <JenisLayananForm
          key={editorKey}
          kodeIpp={kodeIpp}
          item={items.find((entry) => entry.id === editingId)}
          open={editorOpen}
          onOpenChange={(open) => {
            setEditorOpen(open);
            if (!open) setEditingId(null);
          }}
          onSuccess={onRefresh}
        />
      )}
    </div>
  );
}
