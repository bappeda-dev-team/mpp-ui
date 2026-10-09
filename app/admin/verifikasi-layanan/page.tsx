'use client';

import { useState } from 'react';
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
import { Table, TableBody, TableHeader, TableRow } from '@/components/admin/ui/table';

type VerificationItem = {
  id: string;
  serviceTypeId: string;
  serviceType: string;
  service: string;
  description: string;
  agency: string;
  quota: number;
  opensAt: string;
  closesAt: string;
  estimatedDuration: number;
};

const initialVerificationQueue: VerificationItem[] = [
  {
    id: 'LYN-001',
    serviceTypeId: 'JL-001',
    serviceType: 'Administrasi Kependudukan',
    service: 'Perubahan Kartu Keluarga',
    description:
      'Perubahan elemen data atau susunan anggota pada Kartu Keluarga.',
    agency: 'Disdukcapil',
    quota: 60,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-002',
    serviceTypeId: 'JL-002',
    serviceType: 'Perizinan Berusaha',
    service: 'Konsultasi NIB',
    description: 'Pendampingan pendaftaran dan perubahan Nomor Induk Berusaha.',
    agency: 'DPMPTSP',
    quota: 40,
    opensAt: '08.00',
    closesAt: '14.30',
    estimatedDuration: 25,
  },
  {
    id: 'LYN-003',
    serviceTypeId: 'JL-003',
    serviceType: 'Pajak Daerah',
    service: 'Validasi PBB',
    description: 'Validasi data objek dan subjek Pajak Bumi dan Bangunan.',
    agency: 'Bapenda',
    quota: 50,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 15,
  },
  {
    id: 'LYN-004',
    serviceTypeId: 'JL-001',
    serviceType: 'Administrasi Kependudukan',
    service: 'Perekaman KTP-el',
    description:
      'Perekaman biometrik dan data penduduk untuk penerbitan KTP-el.',
    agency: 'Disdukcapil',
    quota: 80,
    opensAt: '08.00',
    closesAt: '15.30',
    estimatedDuration: 15,
  },
  {
    id: 'LYN-005',
    serviceTypeId: 'JL-004',
    serviceType: 'Perizinan Bangunan',
    service: 'Persetujuan Bangunan Gedung',
    description: 'Konsultasi persyaratan dan pemeriksaan awal dokumen PBG.',
    agency: 'DPMPTSP',
    quota: 25,
    opensAt: '08.30',
    closesAt: '14.00',
    estimatedDuration: 30,
  },
  {
    id: 'LYN-006',
    serviceTypeId: 'JL-005',
    serviceType: 'Perizinan Kesehatan',
    service: 'Izin Praktik Tenaga Kesehatan',
    description: 'Verifikasi berkas pengajuan izin praktik tenaga kesehatan.',
    agency: 'Dinas Kesehatan',
    quota: 35,
    opensAt: '08.00',
    closesAt: '14.30',
    estimatedDuration: 25,
  },
  {
    id: 'LYN-007',
    serviceTypeId: 'JL-006',
    serviceType: 'Jaminan Kesehatan',
    service: 'Perubahan Data Kepesertaan',
    description: 'Perubahan identitas dan fasilitas kesehatan peserta JKN.',
    agency: 'BPJS Kesehatan',
    quota: 70,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-008',
    serviceTypeId: 'JL-007',
    serviceType: 'Pendampingan Digital',
    service: 'Aktivasi Identitas Kependudukan Digital',
    description:
      'Pendampingan aktivasi aplikasi Identitas Kependudukan Digital.',
    agency: 'Helpdesk MPP',
    quota: 100,
    opensAt: '08.00',
    closesAt: '16.00',
    estimatedDuration: 10,
  },
  {
    id: 'LYN-009',
    serviceTypeId: 'JL-001',
    serviceType: 'Administrasi Kependudukan',
    service: 'Akta Kelahiran',
    description: 'Pemeriksaan dokumen dan pengajuan penerbitan akta kelahiran.',
    agency: 'Disdukcapil',
    quota: 45,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-010',
    serviceTypeId: 'JL-003',
    serviceType: 'Pajak Daerah',
    service: 'Konsultasi Pajak Daerah',
    description: 'Konsultasi kewajiban, tagihan, dan pembayaran pajak daerah.',
    agency: 'Bapenda',
    quota: 40,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-011',
    serviceTypeId: 'JL-002',
    serviceType: 'Perizinan Berusaha',
    service: 'Izin Usaha',
    description:
      'Pemeriksaan awal dokumen dan klasifikasi pengajuan izin usaha.',
    agency: 'DPMPTSP',
    quota: 35,
    opensAt: '08.00',
    closesAt: '14.30',
    estimatedDuration: 25,
  },
  {
    id: 'LYN-012',
    serviceTypeId: 'JL-005',
    serviceType: 'Perizinan Kesehatan',
    service: 'Rekomendasi Fasilitas Kesehatan',
    description:
      'Pemeriksaan berkas rekomendasi operasional fasilitas kesehatan.',
    agency: 'Dinas Kesehatan',
    quota: 30,
    opensAt: '08.00',
    closesAt: '14.00',
    estimatedDuration: 30,
  },
];

type Decision = 'approved' | 'rejected';

export default function VerificationPage() {
  const [verificationQueue, setVerificationQueue] = useState(
    initialVerificationQueue,
  );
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
