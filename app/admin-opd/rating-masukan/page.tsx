'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { customerReviews } from '@/app/admin-opd/_lib/rating-masukan';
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

function RatingStars({ value }: { value: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 whitespace-nowrap"
      aria-label={`Rating ${value} dari 5`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className={index < value ? 'text-amber-500' : 'text-slate-300'}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
      <span className="ml-1 font-mono text-xs font-semibold text-foreground">
        {value}.0
      </span>
    </span>
  );
}

export default function CustomerReviewsPage() {
  const [query, setQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredReviews = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return customerReviews.filter((review) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [
          review.id,
          review.queueNumber,
          review.customerName,
          review.agency,
          review.service,
          review.feedback,
        ].some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesRating =
        ratingFilter === 'all' || review.rating === Number(ratingFilter);

      return matchesQuery && matchesRating;
    });
  }, [query, ratingFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleReviews = filteredReviews.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">
          Rating dan Masukan Pelanggan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Lihat penilaian dan masukan pelanggan setelah pelayanan selesai.
        </p>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Rating dan masukan pelanggan"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[#f7f8fa] px-4 py-3">
          <div className="relative min-w-64 flex-1 sm:max-w-md">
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
              placeholder="Cari pelanggan, layanan, atau masukan"
              className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
              aria-label="Cari rating dan masukan"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Rating</span>
              <span className="relative">
                <select
                  value={ratingFilter}
                  onChange={(event) => {
                    setRatingFilter(event.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-32 appearance-none rounded-lg border border-border bg-white py-1 pr-11 pl-3 text-sm font-medium text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                >
                  <option value="all">Semua</option>
                  <option value="5">5 bintang</option>
                  <option value="4">4 bintang</option>
                  <option value="3">3 bintang</option>
                  <option value="2">2 bintang</option>
                  <option value="1">1 bintang</option>
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
              </span>
            </label>
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              <strong className="font-semibold text-foreground">
                {filteredReviews.length}
              </strong>{' '}
              masukan
            </span>
          </div>
        </div>

        <Table className="min-w-415">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNumber>No.</ThNumber>
              <Th>ID ulasan</Th>
              <Th>No. antrean</Th>
              <Th>Nama pelanggan</Th>
              <Th>OPD</Th>
              <Th>Layanan</Th>
              <Th>Loket</Th>
              <Th>Rating</Th>
              <Th>Masukan</Th>
              <Th>Tanggal</Th>
              <Th>Jam</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleReviews.length === 0 && <EmptyState colSpan={11} />}
            {visibleReviews.map((review, index) => (
              <TableRow key={review.id}>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {review.id}
                </Td>
                <Td mono>{review.queueNumber}</Td>
                <Td className="min-w-48 font-medium">{review.customerName}</Td>
                <Td className="min-w-44">{review.agency}</Td>
                <Td className="min-w-64">{review.service}</Td>
                <Td className="min-w-28">{review.counter}</Td>
                <Td className="min-w-40">
                  <RatingStars value={review.rating} />
                </Td>
                <Td className="min-w-96 whitespace-normal leading-5">
                  {review.feedback}
                </Td>
                <Td mono className="min-w-32">
                  {review.submittedDate}
                </Td>
                <Td mono className="text-center">
                  {review.submittedTime}
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={filteredReviews.length}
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
