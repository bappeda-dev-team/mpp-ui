'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import Pagination from '@/components/pagination';
import { Td, TdNumber, Th, ThNumber } from '@/components/table-primitives';
import { ossColumns, type OssRow } from './oss-data';

export default function OssTable({
  rows,
  loading,
  error,
  editingDisabled,
  onRetry,
  onEdit,
}: {
  rows: OssRow[];
  loading: boolean;
  error: string;
  editingDisabled: boolean;
  onRetry: () => void;
  onEdit: (row: OssRow) => void;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(rows.length / pageSize)),
  );
  const start = (currentPage - 1) * pageSize;

  return (
    <section
      aria-label="Daftar data OSS"
      className="border-table-nav-border! overflow-hidden rounded-xl border bg-card"
    >
      {error && (
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Coba lagi
          </Button>
        </div>
      )}
      {loading && (
        <output className="block border-b px-4 py-3 text-sm text-muted-foreground">
          Memuat data OSS…
        </output>
      )}
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <ThNumber>No.</ThNumber>
            {ossColumns.map((column) => (
              <Th key={column}>{column}</Th>
            ))}
            <Th className="sticky right-0 z-10 min-w-24 bg-table-nav-bg! text-center">
              Aksi
            </Th>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.slice(start, start + pageSize).map((row, index) => (
            <TableRow key={row.id} className="group">
              <TdNumber>{start + index + 1}</TdNumber>
              {ossColumns.map((column) => (
                <Td
                  key={column}
                  className="max-w-72 min-w-28 wrap-break-word whitespace-normal"
                >
                  {String(row.values[column] ?? '').trim() || '–'}
                </Td>
              ))}
              <Td className="sticky right-0 z-10 bg-card text-center group-hover:bg-muted">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`Edit Tanggal Terbit baris ${start + index + 1}`}
                  disabled={editingDisabled}
                  onClick={() => onEdit(row)}
                >
                  <Pencil aria-hidden="true" /> Edit
                </Button>
              </Td>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {rows.length === 0 && !loading && !error && (
        <p className="border-t px-4 py-12 text-center text-sm text-muted-foreground">
          Belum ada data OSS.
        </p>
      )}
      {rows.length > 0 && (
        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={rows.length}
          onPageChange={setPage}
          onPageSizeChange={(value) => {
            setPageSize(value);
            setPage(1);
          }}
        />
      )}
    </section>
  );
}
