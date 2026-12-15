'use client';

import { useMemo, useState } from 'react';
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
import type { OssRow } from './oss-data';

function columnLabel(key: string) {
  const label = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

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
  const columns = useMemo(
    () =>
      [...new Set(rows.flatMap((row) => Object.keys(row.values)))].filter(
        (column) => column !== 'Tanggal Terbit',
      ),
    [rows],
  );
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
            {columns.map((key) => (
              <Th key={key}>{columnLabel(key)}</Th>
            ))}
            <Th>Tanggal Terbit</Th>
            <Th className="w-24 text-center">Aksi</Th>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.slice(start, start + pageSize).map((row, index) => (
            <TableRow key={row.id}>
              <TdNumber>{start + index + 1}</TdNumber>
              {columns.map((key) => (
                <Td
                  key={key}
                  className="max-w-72 min-w-28 wrap-break-word whitespace-normal"
                >
                  {String(row.values[key] ?? '').trim() || '–'}
                </Td>
              ))}
              <Td>
                {String(row.values['Tanggal Terbit'] ?? '').trim() || '–'}
              </Td>
              <Td className="text-center">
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
          {rows.length === 0 && !loading && !error && (
            <TableRow>
              <Td
                colSpan={3}
                className="py-12 text-center text-muted-foreground"
              >
                Belum ada data OSS.
              </Td>
            </TableRow>
          )}
        </TableBody>
      </Table>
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
