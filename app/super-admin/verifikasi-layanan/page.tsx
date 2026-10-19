'use client';

import { useState } from 'react';
import { useServiceTypes } from '@/hooks/use-service-types';
import { masterOpds } from '@/lib/service-types';
import { initialServices } from '@/lib/service-catalog';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import Pagination from '@/components/pagination';
import {
  SelectionActionPanel,
  SelectionCheckbox,
} from '@/components/admin/selection-controls';
import {
  EmptyState,
  Th,
  ThNumber,
  ThSelect,
  Td,
  TdNumber,
  TdSelect,
} from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';

const initialVerificationQueue = initialServices.map(
  ({ serviceName, ...service }) => ({ ...service, service: serviceName }),
);

type Decision = 'approved' | 'rejected';

export default function VerificationPage() {
  const { serviceTypes } = useServiceTypes();
  const [verificationRecords, setVerificationQueue] = useState(
    initialVerificationQueue,
  );
  const verificationQueue = verificationRecords.map((item) => {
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
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.max(1, Math.ceil(verificationQueue.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleQueue = verificationQueue.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectedItems = verificationQueue.filter((item) =>
    selectedIds.has(item.id),
  );
  const allSelected =
    verificationQueue.length > 0 &&
    selectedItems.length === verificationQueue.length;
  const someSelected = selectedItems.length > 1 && !allSelected;

  function toggleItem(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllItems() {
    if (allSelected) {
      setSelectedIds(new Set());
      return;
    }

    setSelectedIds(new Set(verificationQueue.map((item) => item.id)));
  }

  function decideSelected(result: Decision) {
    if (selectedItems.length === 0) return;

    const selectedCount = selectedItems.length;
    const selectedService = selectedItems[0]?.service;
    const remainingCount = verificationQueue.length - selectedCount;
    const nextPageCount = Math.max(1, Math.ceil(remainingCount / pageSize));

    setVerificationQueue((current) =>
      current.filter((entry) => !selectedIds.has(entry.id)),
    );
    setSelectedIds(new Set());
    setPage((current) => Math.min(current, nextPageCount));

    const description =
      selectedCount === 1
        ? `${selectedService} telah ${result === 'approved' ? 'disetujui' : 'ditolak'}.`
        : `Keputusan diterapkan pada ${selectedCount} pengajuan layanan.`;

    if (result === 'approved') {
      toast.success(
        selectedCount === 1
          ? 'Layanan disetujui'
          : `${selectedCount} layanan disetujui`,
        { description },
      );
      return;
    }

    toast.error(
      selectedCount === 1
        ? 'Layanan ditolak'
        : `${selectedCount} layanan ditolak`,
      { description },
    );
  }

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
        <SelectionActionPanel
          selectedCount={selectedItems.length}
          itemLabel="layanan"
          onClear={() => setSelectedIds(new Set())}
        >
          <button
            type="button"
            onClick={() => decideSelected('rejected')}
            className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
            aria-label={`Tolak ${selectedItems.length} layanan dipilih`}
          >
            <X size={13} aria-hidden="true" /> Tolak
          </button>
          <button
            type="button"
            onClick={() => decideSelected('approved')}
            className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-primary bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-[#1e514a]"
            aria-label={`Setujui ${selectedItems.length} layanan dipilih`}
          >
            <Check size={13} aria-hidden="true" /> Setujui
          </button>
        </SelectionActionPanel>

        <Table className="min-w-360">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThSelect>
                <SelectionCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={verificationQueue.length === 0}
                  onChange={toggleAllItems}
                  label={
                    allSelected
                      ? `Batalkan pilihan semua ${verificationQueue.length} layanan`
                      : `Pilih semua ${verificationQueue.length} layanan`
                  }
                />
              </ThSelect>
              <ThNumber>No.</ThNumber>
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
            {visibleQueue.map((item, index) => (
              <TableRow
                key={item.id}
                data-state={selectedIds.has(item.id) ? 'selected' : undefined}
                className="data-[state=selected]:bg-[#eff7f4]"
              >
                <TdSelect>
                  <SelectionCheckbox
                    checked={selectedIds.has(item.id)}
                    onChange={() => toggleItem(item.id)}
                    label={`Pilih ${item.service}`}
                  />
                </TdSelect>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {item.id}
                </Td>
                <Td className="min-w-56">
                  <span className="block font-medium">{item.serviceType}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {item.serviceTypeId}
                  </span>
                </Td>
                <Td className="min-w-60 font-medium">{item.service}</Td>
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
                <Td className="text-center">{item.estimatedDuration} menit</Td>
              </TableRow>
            ))}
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
