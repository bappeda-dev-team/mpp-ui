'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useServiceTypes } from '@/hooks/use-service-types';
import { masterOpds } from '@/lib/service-types';
import { ArrowUpRight } from 'lucide-react';
import Pagination from '@/components/pagination';
import { useVerificationQueue } from './_components/verification-queue-provider';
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

export default function VerificationPage() {
  const router = useRouter();
  const { serviceTypes } = useServiceTypes();
  const { pendingServices, page, setPage, pageSize, setPageSize } =
    useVerificationQueue();
  const verificationQueue = pendingServices.map((item) => {
    const serviceType = serviceTypes.find(
      (type) => type.id === item.serviceTypeId,
    );
    return {
      ...item,
      serviceType: serviceType?.name ?? 'Jenis layanan tidak tersedia',
      agency:
        masterOpds.find((opd) => opd.id === serviceType?.opdId)?.name ?? '—',
    };
  });
  const pageCount = Math.max(1, Math.ceil(verificationQueue.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleQueue = verificationQueue.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">
          Verifikasi Layanan
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Tinjau pengajuan layanan dari Admin OPD sebelum dipublikasikan.
        </p>
      </header>

      <section
        id="verifikasi"
        className="border-table-nav-border! scroll-mt-6 overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar layanan yang menunggu verifikasi"
      >
        <Table className="min-w-360">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThNumber>No.</ThNumber>
              <Th className="w-28 min-w-28 text-center">Aksi</Th>
              <Th>ID layanan</Th>
              <Th>Jenis layanan</Th>
              <Th>Nama layanan</Th>
              <Th>Deskripsi</Th>
              <Th className="min-w-52">OPD</Th>
              <Th className="text-center">Kuota</Th>
              <Th className="text-center">Jam aktif</Th>
              <Th className="text-center">Jam tutup</Th>
              <Th className="text-center">Estimasi durasi</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleQueue.length === 0 && <EmptyState colSpan={11} />}
            {visibleQueue.map((item, index) => {
              const detailHref = `/super-admin/verifikasi-layanan/${item.id}`;
              return (
                <TableRow
                  key={item.id}
                  className="cursor-pointer hover:bg-[#eff7f4] focus-within:bg-[#eff7f4]"
                  onClick={() => router.push(detailHref)}
                >
                  <TdNumber>
                    {(currentPage - 1) * pageSize + index + 1}
                  </TdNumber>
                  <Td className="text-center">
                    <Link
                      href={detailHref}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Lihat detail layanan ${item.serviceName}`}
                      className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-[#edf5f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      Detail <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </Td>
                  <Td mono className="font-semibold">
                    {item.id}
                  </Td>
                  <Td className="min-w-56">
                    <span className="block font-medium">
                      {item.serviceType}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                      {item.serviceTypeId}
                    </span>
                  </Td>
                  <Td className="min-w-60 font-medium">{item.serviceName}</Td>
                  <Td className="min-w-80 whitespace-normal leading-5">
                    {item.description}
                  </Td>
                  <Td className="min-w-52 whitespace-nowrap">{item.agency}</Td>
                  <Td mono className="text-center">
                    {item.quota}
                  </Td>
                  <Td mono className="text-center">
                    {item.opensAt}
                  </Td>
                  <Td mono className="text-center">
                    {item.closesAt}
                  </Td>
                  <Td className="text-center">
                    {item.estimatedDuration} menit
                  </Td>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={verificationQueue.length}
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
