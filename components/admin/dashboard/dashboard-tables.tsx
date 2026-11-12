'use client';

import { useMemo, useState } from 'react';
import { ArrowDownUp, Search, Star } from 'lucide-react';
import Pagination from '@/components/pagination';
import {
  Badge,
  EmptyState,
  Th,
  ThNum,
  Td,
} from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import {
  type DashboardCounterView,
  type DashboardFeedbackView,
  type DashboardQueueRow,
  getCounterName,
  getOpdName,
  getQueueWaitMinutes,
  getServiceName,
} from '@/lib/dashboard-data';

function SectionHeading({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string;
}) {
  return (
    <header>
      <h2
        id={id}
        className="text-lg font-semibold tracking-[-0.025em] text-foreground"
      >
        {title}
      </h2>
      <p className="mt-1 text-sm leading-5 text-muted-foreground">
        {description}
      </p>
    </header>
  );
}

function queueStatusStyle(status: DashboardQueueRow['status']) {
  if (status === 'Selesai') return undefined;
  if (status === 'Dilayani') return 'border-blue-200 bg-blue-50 text-blue-700';
  if (status === 'Dipanggil')
    return 'border-amber-200 bg-amber-50 text-amber-700';
  if (status === 'Dibatalkan') return 'border-red-200 bg-red-50 text-red-700';
  if (status === 'Check-in') return 'border-cyan-200 bg-cyan-50 text-cyan-700';
  return 'border-zinc-200 bg-zinc-50 text-zinc-700';
}

function counterStatusStyle(status: DashboardCounterView['status']) {
  if (status === 'Online') return undefined;
  if (status === 'Istirahat') {
    return 'border-amber-200 bg-amber-50 text-amber-700';
  }
  return 'border-red-200 bg-red-50 text-red-700';
}

function displayTime(value: string | null) {
  return value ?? '-';
}

export function QueueTable({ rows }: { rows: DashboardQueueRow[] }) {
  const [query, setQuery] = useState('');
  const [descendingWait, setDescendingWait] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return rows
      .filter(
        (row) =>
          !normalizedQuery ||
          row.number.toLowerCase().includes(normalizedQuery) ||
          row.visitor.toLowerCase().includes(normalizedQuery) ||
          getServiceName(row.serviceId).toLowerCase().includes(normalizedQuery),
      )
      .sort((a, b) => {
        if (!descendingWait)
          return a.registeredAt.localeCompare(b.registeredAt);
        return (getQueueWaitMinutes(b) ?? -1) - (getQueueWaitMinutes(a) ?? -1);
      });
  }, [descendingWait, query, rows]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <section className="space-y-3" aria-labelledby="queue-table-title">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
        <SectionHeading
          id="queue-table-title"
          title="Semua antrean dan pengunjung"
          description="Waktu dan status mengikuti alur antrean pada use case sistem."
        />
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1 sm:flex-none">
            <span className="sr-only">Cari antrean</span>
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nomor atau pengunjung"
              className="h-9 w-full rounded-lg border border-input bg-white pl-9 pr-3 text-xs outline-none focus:border-[#28665d] focus:ring-2 focus:ring-[#28665d]/15"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setDescendingWait((current) => !current);
              setPage(1);
            }}
            className="interactive inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ArrowDownUp size={14} aria-hidden="true" /> Waktu tunggu
          </button>
        </div>
      </div>

      <div className="border-table-nav-border! overflow-hidden rounded-xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNum className="w-16">No.</ThNum>
              <Th>Nomor</Th>
              <Th>Pengunjung</Th>
              <Th>IPP</Th>
              <Th>Layanan</Th>
              <Th>Loket</Th>
              <Th className="text-center">Daftar</Th>
              <Th className="text-center">Check-in</Th>
              <Th className="text-center">Mulai</Th>
              <Th className="text-center">Selesai</Th>
              <Th className="text-center">Tunggu</Th>
              <Th className="text-right">Status</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 && <EmptyState colSpan={12} />}
            {visibleRows.map((row, index) => {
              const waitMinutes = getQueueWaitMinutes(row);
              return (
                <TableRow key={row.id}>
                  <Td mono className="text-center">
                    {(currentPage - 1) * pageSize + index + 1}
                  </Td>
                  <Td mono className="font-semibold">
                    {row.number}
                  </Td>
                  <Td className="font-medium">{row.visitor}</Td>
                  <Td>{getOpdName(row.opdId)}</Td>
                  <Td>{getServiceName(row.serviceId)}</Td>
                  <Td>{getCounterName(row.counterId)}</Td>
                  <Td mono className="text-center">
                    {row.registeredAt}
                  </Td>
                  <Td mono className="text-center">
                    {displayTime(row.checkInAt)}
                  </Td>
                  <Td mono className="text-center">
                    {displayTime(row.startedAt)}
                  </Td>
                  <Td mono className="text-center">
                    {displayTime(row.completedAt)}
                  </Td>
                  <Td mono className="text-center">
                    {waitMinutes === null ? '-' : `${waitMinutes} mnt`}
                  </Td>
                  <Td className="text-right">
                    <Badge className={queueStatusStyle(row.status)}>
                      {row.status}
                    </Badge>
                  </Td>
                </TableRow>
              );
            })}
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
      </div>
    </section>
  );
}

export function CounterStatusTable({
  counters,
}: {
  counters: DashboardCounterView[];
}) {
  return (
    <section className="space-y-3" aria-labelledby="counter-table-title">
      <SectionHeading
        id="counter-table-title"
        title="Status detail loket"
        description="Penugasan operator dan antrean aktif pada setiap loket."
      />
      <div className="border-table-nav-border! overflow-hidden rounded-xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNum className="w-16">No.</ThNum>
              <Th>Loket</Th>
              <Th>Operator</Th>
              <Th>IPP</Th>
              <Th>Layanan</Th>
              <Th className="text-center">Antrean aktif</Th>
              <Th className="text-right">Status</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {counters.length === 0 && <EmptyState colSpan={7} />}
            {counters.map((counter, index) => (
              <TableRow key={counter.id}>
                <Td mono className="text-center">
                  {index + 1}
                </Td>
                <Td className="font-medium">{counter.label}</Td>
                <Td>{counter.operator}</Td>
                <Td>{getOpdName(counter.opdId)}</Td>
                <Td>Seluruh layanan IPP</Td>
                <Td mono className="text-center">
                  {counter.activeTicket}
                </Td>
                <Td className="text-right">
                  <Badge className={counterStatusStyle(counter.status)}>
                    {counter.status}
                  </Badge>
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

export function FeedbackTable({ rows }: { rows: DashboardFeedbackView[] }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = rows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <section className="space-y-3" aria-labelledby="feedback-table-title">
      <SectionHeading
        id="feedback-table-title"
        title="Rating dan masukan"
        description="Ulasan yang terhubung langsung dengan antrean yang telah selesai."
      />
      <div className="border-table-nav-border! overflow-hidden rounded-xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNum className="w-16">No.</ThNum>
              <Th>Nomor antrean</Th>
              <Th className="text-center">Rating</Th>
              <Th>Pengunjung</Th>
              <Th>IPP</Th>
              <Th>Layanan</Th>
              <Th>Loket</Th>
              <Th>Masukan</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 && <EmptyState colSpan={8} />}
            {visibleRows.map((row, index) => (
              <TableRow key={row.id}>
                <Td mono className="text-center">
                  {(currentPage - 1) * pageSize + index + 1}
                </Td>
                <Td mono className="font-semibold">
                  {row.queueNumber}
                </Td>
                <Td className="text-center">
                  <span
                    className="inline-flex items-center gap-1 font-mono font-semibold text-[#28665d]"
                    aria-label={`Rating ${row.rating} dari 5`}
                  >
                    <Star size={14} fill="currentColor" aria-hidden="true" />
                    {row.rating}
                  </span>
                </Td>
                <Td className="font-medium">{row.visitor}</Td>
                <Td>{getOpdName(row.opdId)}</Td>
                <Td>{getServiceName(row.serviceId)}</Td>
                <Td>{getCounterName(row.counterId)}</Td>
                <Td className="min-w-72 whitespace-normal leading-5">
                  {row.comment}
                </Td>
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
      </div>
    </section>
  );
}
