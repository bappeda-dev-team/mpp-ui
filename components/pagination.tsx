'use client';

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

function getVisiblePages(page: number, pageCount: number) {
  if (pageCount <= 3) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const start = Math.min(Math.max(1, page - 1), pageCount - 2);
  return [start, start + 1, start + 2];
}

export default function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const firstItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, total);
  const visiblePages = getVisiblePages(currentPage, pageCount);

  const navigationButtonClass =
    'interactive inline-flex size-7 items-center justify-center rounded-md border border-border bg-white p-0 text-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-50';

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-[#f7f8fa] px-4 py-3">
      <div className="text-[12.5px] text-muted-foreground">
        Menampilkan{' '}
        <strong className="font-semibold text-foreground">
          {firstItem}-{lastItem}
        </strong>{' '}
        dari <strong className="font-semibold text-foreground">{total}</strong>{' '}
        data
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="flex items-center gap-2.5 text-[12.5px] text-muted-foreground">
          <span>Per halaman</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="cursor-pointer rounded-md border border-border bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            aria-label="Jumlah data per halaman"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </label>

        <nav className="flex gap-1" aria-label="Navigasi halaman tabel">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(1)}
            className={navigationButtonClass}
            aria-label="Halaman pertama"
          >
            <ChevronsLeft size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className={navigationButtonClass}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft size={12} aria-hidden="true" />
          </button>

          {visiblePages.map((pageNumber) => {
            const isActive = pageNumber === currentPage;
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => onPageChange(pageNumber)}
                className={`interactive h-7 min-w-7 rounded-md border px-2 text-[12.5px] font-semibold ${
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-white text-foreground'
                }`}
                aria-label={`Halaman ${pageNumber}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => onPageChange(currentPage + 1)}
            className={navigationButtonClass}
            aria-label="Halaman berikutnya"
          >
            <ChevronRight size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => onPageChange(pageCount)}
            className={navigationButtonClass}
            aria-label="Halaman terakhir"
          >
            <ChevronsRight size={12} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </footer>
  );
}
