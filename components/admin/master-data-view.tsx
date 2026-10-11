'use client';

import { useState } from 'react';
import Pagination from '@/components/pagination';
import { EmptyState, Th, ThNum, Td } from '@/components/table-primitives';
import { Table, TableBody, TableHeader, TableRow } from '@/components/admin/ui/table';

type MasterRow = { id: string; values: string[] };

export default function MasterDataView({
  title,
  description,
  columns,
  rows,
}: {
  title: string;
  description: string;
  columns: string[];
  rows: MasterRow[];
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = rows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </header>
      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label={`Daftar ${title}`}
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNum className="w-16">No.</ThNum>
              {columns.map((column) => (
                <Th key={column}>{column}</Th>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 && (
              <EmptyState colSpan={columns.length + 1} />
            )}
            {visibleRows.map((row, index) => (
              <TableRow key={row.id}>
                <Td mono className="text-center">
                  {(currentPage - 1) * pageSize + index + 1}
                </Td>
                {row.values.map((value, valueIndex) => (
                  <Td
                    key={`${row.id}-${valueIndex}`}
                    className={valueIndex === 0 ? 'font-medium' : undefined}
                  >
                    {value}
                  </Td>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={rows.length}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </section>
    </div>
  );
}
