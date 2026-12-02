'use client';

import { useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import Pagination from '@/components/pagination';
import { EmptyState, Th, ThNum, Td } from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';

type MasterRow = { id: string; values: string[] };

export default function MasterDataView({
  title,
  description,
  columns,
  rows,
  headerAction,
  searchPlaceholder,
  searchAction,
  renderCell,
  onRowClick,
  itemLabel = 'pegawai',
}: {
  title: string;
  description: string;
  columns: string[];
  rows: MasterRow[];
  headerAction?: ReactNode;
  searchPlaceholder?: string;
  searchAction?: ReactNode;
  renderCell?: (
    value: string,
    valueIndex: number,
    row: MasterRow,
  ) => ReactNode;
  onRowClick?: (row: MasterRow) => void;
  itemLabel?: string;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();
  const filteredRows = normalizedQuery
    ? rows.filter((row) =>
        row.values.some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        ),
      )
    : rows;
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="space-y-7">
      <header
        className={
          headerAction
            ? 'flex flex-wrap items-end justify-between gap-4'
            : undefined
        }
      >
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        {headerAction}
      </header>
      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label={`Daftar ${title}`}
      >
        {searchPlaceholder && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[#f7f8fa] px-4 py-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
              <div className="relative w-full sm:max-w-md">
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
                  placeholder={searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                  aria-label={`Cari ${title.toLowerCase()}`}
                />
              </div>
              {searchAction}
            </div>
            <span className="text-xs text-muted-foreground" aria-live="polite">
              <strong className="font-semibold text-foreground">
                {filteredRows.length}
              </strong>{' '}
              {itemLabel}
            </span>
          </div>
        )}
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
              <TableRow
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
                className={onRowClick ? 'cursor-pointer hover:bg-[#eff7f4]' : undefined}
              >
                <Td mono className="text-center">
                  {(currentPage - 1) * pageSize + index + 1}
                </Td>
                {row.values.map((value, valueIndex) => (
                  <Td
                    key={`${row.id}-${valueIndex}`}
                    className={valueIndex === 0 ? 'font-medium' : undefined}
                  >
                    {renderCell
                      ? renderCell(value, valueIndex, row)
                      : value}
                  </Td>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={filteredRows.length}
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
