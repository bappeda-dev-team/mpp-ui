'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  Pencil,
  Plus,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Td,
  TdNumber,
  Th,
  ThNumber,
} from '@/components/table-primitives';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/admin/ui/dialog';
import { Textarea } from '@/components/admin/ui/textarea';
import type {
  JenisLayananByIpp,
  LayananByJenis,
} from '@/services/jenis-layanan.service';
import { submitJenisLayananAction } from '../../actions';
import LayananForm from './jenis-layanan-form';
import JenisLayananForm from '../master-jenis-layanan/master-jenis-layanan-form';
import StandardPelayananTable from '@/components/admin/standard-pelayanan-table';

const outlineButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const primaryButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

type VerificationStatus = 'approved' | 'rejected';

export default function JenisLayananDetail({
  item,
  layanan,
  onRefresh,
  onVerify,
  listHref = '/admin-ipp/data-master/jenis-layanan',
  showSubmissionAction = true,
  showVerificationAction = false,
  readOnly = false,
}: {
  item: JenisLayananByIpp;
  layanan: LayananByJenis[];
  onRefresh?: () => void;
  onVerify?: (status: VerificationStatus, catatan: string) => Promise<void>;
  listHref?: string;
  showSubmissionAction?: boolean;
  showVerificationAction?: boolean;
  readOnly?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [typeEditorOpen, setTypeEditorOpen] = useState(false);
  const [typeEditorKey] = useState(0);
  const [addLayananOpen, setAddLayananOpen] = useState(false);
  const [addLayananKey, setAddLayananKey] = useState(0);
  const [editingLayanan, setEditingLayanan] = useState<LayananByJenis | null>(null);
  const [editingLayananKey, setEditingLayananKey] = useState(0);
  const [ajukanTarget, setAjukanTarget] = useState<LayananByJenis | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationChoiceOpen, setVerificationChoiceOpen] = useState(false);
  const [rejectionOpen, setRejectionOpen] = useState(false);
  const [catatan, setCatatan] = useState('');
  const [catatanError, setCatatanError] = useState('');
  const verificationStatus = (
    item.statusVerifikasi ?? item.status
  )?.toLowerCase();
  const isVerified = verificationStatus === 'approved';
  const isRejected = verificationStatus === 'rejected';
  const isPending = verificationStatus === 'pending';
  async function confirmAjukan() {
    setSubmitting(true);
    const result = await submitJenisLayananAction(item.id);
    setSubmitting(false);

    if (!result.success) {
      toast.error('Gagal mengajukan layanan', {
        description: result.message,
      });
      return;
    }

    setAjukanTarget(null);
    setSubmitted(true);
    toast.success('Layanan berhasil diajukan', {
      description: 'Menunggu verifikasi dari super admin.',
    });
  }

  async function confirmVerification(
    status: VerificationStatus,
    note: string,
  ) {
    if (!onVerify || isVerified || isRejected) return;

    setVerifying(true);
    try {
      await onVerify(status, note);
      setVerificationChoiceOpen(false);
      setRejectionOpen(false);
      toast.success(
        status === 'rejected'
          ? 'Layanan berhasil ditolak.'
          : 'Layanan berhasil diverifikasi.',
      );
    } catch (error) {
      toast.error('Gagal memverifikasi layanan.', {
        description:
          error instanceof Error ? error.message : 'Silakan coba lagi nanti.',
      });
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-4">
        <Link
          href={listHref}
          className="interactive inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Kembali ke Master Jenis
          Layanan
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-5 rounded-xl border border-primary/25 bg-[#edf4f1] p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold tracking-wider text-primary uppercase">
              Jenis layanan
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              {item.jenisLayanan} . {item.kodeGerai} · {item.namaIpp} ·{' '}
              {layanan.length} layanan
            </h1>
            <p className="mt-2 font-bold tracking-wider text-sm text-foreground/75">
              Kuota {item.kuota} pemohon · Jam aktif{' '}
              {item.jadwal[0]?.jamBuka ?? '-'} · Jam tutup{' '}
              {item.jadwal[0]?.jamTutup ?? '-'} · Estimasi durasi{' '}
              {layanan[0]?.estimasiDurasi ?? '-'} menit
            </p>
          </div>
        </div>
      </header>

      <section className="space-y-4" aria-labelledby="services-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="services-heading" className="text-xl font-semibold">
              Daftar layanan
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pilih layanan untuk melihat deskripsi, standar layanan, dan
              jadwal.
            </p>
          </div>
          {!readOnly && (
            <button
              type="button"
              onClick={() => {
                setAddLayananKey((key) => key + 1);
                setAddLayananOpen(true);
              }}
              className={primaryButton}
            >
              <Plus size={16} aria-hidden="true" /> Tambah layanan
            </button>
          )}
        </div>

        {layanan.length === 0 ? (
          <div className="rounded-xl border border-border bg-white p-7">
            <p className="font-semibold">Belum ada layanan dalam jenis ini.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Gunakan Tambah layanan untuk mengisi rincian, standar, dan jadwal.
            </p>
          </div>
        ) : (
          <div className="border-table-nav-border! overflow-hidden rounded-xl border bg-white">
            <Table className="min-w-170">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <ThNumber>No.</ThNumber>
                  <Th className="px-5">Nama layanan</Th>
                  <Th className="w-52 px-5">Status</Th>
                  <Th className="w-44 px-5">Aksi</Th>
                </TableRow>
              </TableHeader>
              <TableBody>
                {layanan.map((entry, index) => {
                  const rowId = `${entry.layanan}-${index}`;
                  const expanded = expandedId === rowId;
                  const detailId = `service-detail-${index}`;
                  const status = entry.isAktif ? 'approved' : 'rejected';
                  return (
                    <Fragment key={rowId}>
                      <TableRow
                        className={
                          expanded
                            ? 'border-b-0! bg-[#f7faf8]'
                            : 'hover:bg-muted/25'
                        }
                      >
                        <TdNumber className={expanded ? 'border-b-0!' : ''}>
                          {index + 1}
                        </TdNumber>
                        <Td
                          className={`px-5 py-4 font-semibold ${expanded ? 'border-b-0!' : ''}`}
                        >
                          {entry.layanan}
                        </Td>
                        <Td
                          className={`px-5 py-4 ${expanded ? 'border-b-0!' : ''}`}
                        >
                          <Badge
                            className={
                              status === 'approved'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-red-200 bg-red-50 text-red-700'
                            }
                          >
                            {entry.isAktif ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </Td>
                        <Td
                          className={`px-5 py-4 ${expanded ? 'border-b-0!' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId((current) =>
                                current === rowId ? null : rowId,
                              )
                            }
                            aria-expanded={expanded}
                            aria-controls={detailId}
                            className="interactive inline-flex items-center gap-1.5 font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            {expanded ? 'Tutup detail' : 'Lihat detail'}
                            <motion.span
                              animate={{ rotate: expanded ? 180 : 0 }}
                              transition={
                                shouldReduceMotion
                                  ? { duration: 0 }
                                  : {
                                      type: 'spring',
                                      stiffness: 260,
                                      damping: 24,
                                    }
                              }
                              className="inline-flex"
                            >
                              <ChevronDown size={16} aria-hidden="true" />
                            </motion.span>
                          </button>
                        </Td>
                      </TableRow>
                      <TableRow
                        className={
                          expanded
                            ? 'hover:bg-transparent'
                            : 'border-0 hover:bg-transparent'
                        }
                      >
                        <Td
                          id={detailId}
                          colSpan={4}
                          aria-label={`Rincian ${entry.layanan}`}
                          aria-hidden={!expanded}
                          className="border-0! bg-[#f7faf8] p-0! whitespace-normal"
                        >
                          <AnimatePresence initial={false}>
                            {expanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={
                                  shouldReduceMotion
                                    ? { duration: 0 }
                                    : {
                                        height: {
                                          duration: 0.28,
                                          ease: [0.22, 1, 0.36, 1],
                                        },
                                        opacity: { duration: 0.14 },
                                      }
                                }
                                className="overflow-hidden"
                              >
                                <div className="bg-[#f7faf8] px-4 py-4 sm:px-5 sm:py-5">
                                  <div className="space-y-6 rounded-xl border border-primary bg-primary p-4 text-primary-foreground sm:p-6">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <div>
                                        <p className="text-xs font-bold tracking-wide text-white/85 uppercase">
                                          Detail layanan
                                        </p>
                                        <h3 className="mt-1 text-lg font-semibold">
                                          {entry.layanan}
                                        </h3>
                                      </div>
                                      {!readOnly && (
                                        <div className="flex flex-wrap gap-2">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingLayanan(entry);
                                              setEditingLayananKey((key) => key + 1);
                                            }}
                                            className={outlineButton}
                                          >
                                            <Pencil
                                              size={15}
                                              aria-hidden="true"
                                            />{' '}
                                            Ubah layanan
                                          </button>
                                        </div>
                                      )}
                                    </div>

                                    <div className="rounded-lg border border-primary/15 bg-white p-4 text-foreground">
                                      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-primary uppercase">
                                        <FileText
                                          size={15}
                                          aria-hidden="true"
                                        />
                                        Deskripsi
                                      </p>
                                      <p className="mt-1 text-sm leading-6">
                                        {entry.deskripsi || '-'}
                                      </p>
                                    </div>

                                    <div className="grid gap-6 lg:grid-cols-2">
                                      <section
                                        aria-label={`Standar ${entry.layanan}`}
                                      >
                                        <h4 className="flex items-center gap-2 font-semibold text-primary-foreground">
                                          <ClipboardList
                                            size={17}
                                            aria-hidden="true"
                                          />
                                          Standar layanan
                                        </h4>
                                        <div className="mt-3">
                                          <StandardPelayananTable
                                            persyaratan={entry.persyaratan}
                                            standar={entry.standarPelayanan}
                                          />
                                        </div>
                                      </section>
                                      <section
                                        aria-label={`Jadwal ${entry.layanan}`}
                                        className="flex flex-col items-center text-center"
                                      >
                                        <h4 className="flex items-center gap-2 font-semibold text-primary-foreground">
                                          <CalendarDays
                                            size={17}
                                            aria-hidden="true"
                                          />{' '}
                                          Jadwal layanan
                                        </h4>
                                        {entry.jadwal.length === 0 ? (
                                          <p className="mt-2 text-sm text-white/85">
                                            Belum ada jadwal layanan.
                                          </p>
                                        ) : (
                                          <div className="mt-3 overflow-hidden rounded-lg border border-border bg-white text-foreground">
                                            <table className="w-full text-left text-sm">
                                              <thead className="border-b border-border bg-white text-foreground">
                                                <tr>
                                                  <th
                                                    scope="col"
                                                    className="px-4 py-3"
                                                  >
                                                    Hari
                                                  </th>
                                                  <th
                                                    scope="col"
                                                    className="px-4 py-3"
                                                  >
                                                    Jam
                                                  </th>
                                                </tr>
                                              </thead>
                                              <tbody className="divide-y divide-border">
                                                {entry.jadwal.map((j) => (
                                                  <tr
                                                    key={`${j.hari}-${j.jamBuka}`}
                                                  >
                                                    <td className="px-4 py-3">
                                                      {j.hari}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono font-semibold text-primary">
                                                      {j.jamBuka} - {j.jamTutup}
                                                    </td>
                                                  </tr>
                                                ))}
                                              </tbody>
                                            </table>
                                          </div>
                                        )}
                                      </section>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Td>
                      </TableRow>
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {showSubmissionAction && layanan.length > 0 && (
          <div className="flex justify-end">
            {isVerified ? (
              <p className="inline-flex h-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-8 text-base font-semibold text-emerald-700">
                Layanan sudah disetujui
              </p>
            ) : isRejected ? (
              <p className="inline-flex h-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 px-8 text-base font-semibold text-red-700">
                Layanan ditolak
              </p>
            ) : submitted || isPending ? (
              <p className="inline-flex h-12 items-center justify-center rounded-xl border border-primary/30 bg-white px-8 text-base font-semibold text-primary">
                Layanan ini sudah diajukan, tunggu verifikasi dari super admin
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setAjukanTarget(layanan[0])}
                className="interactive inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-border bg-white px-8 text-base font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Send size={20} aria-hidden="true" /> Ajukan layanan
              </button>
            )}
          </div>
        )}

        {showVerificationAction && layanan.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!onVerify || isVerified || isRejected) return;
                setVerificationChoiceOpen(true);
              }}
              disabled={verifying || isVerified || isRejected}
              className="interactive inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-border bg-white px-8 text-base font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldCheck size={20} aria-hidden="true" />
              {isVerified
                ? 'Layanan ini sudah diverifikasi'
                : isRejected
                  ? 'Layanan ditolak'
                : verifying
                  ? 'Memverifikasi...'
                  : 'Verifikasi layanan'}
            </button>
          </div>
        )}
      </section>

      <Dialog
        open={verificationChoiceOpen}
        onOpenChange={setVerificationChoiceOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Verifikasi layanan</DialogTitle>
            <DialogDescription>
              Pilih keputusan verifikasi untuk layanan ini.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => {
                setCatatan('');
                setCatatanError('');
                setVerificationChoiceOpen(false);
                setRejectionOpen(true);
              }}
              disabled={verifying}
              className="interactive h-9 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Rejected
            </button>
            <button
              type="button"
              onClick={() => void confirmVerification('approved', '')}
              disabled={verifying}
              className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Approved
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectionOpen} onOpenChange={setRejectionOpen}>
        <DialogContent className="sm:max-w-lg">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const note = catatan.trim();
              if (!note) {
                setCatatanError('Catatan wajib diisi.');
                return;
              }
              void confirmVerification('rejected', note);
            }}
          >
            <DialogHeader>
              <DialogTitle>Rejected</DialogTitle>
              <DialogDescription>
                Isi catatan alasan penolakan layanan.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5 py-5">
              <label htmlFor="verification-catatan" className="text-sm font-medium">
                Catatan
              </label>
              <Textarea
                id="verification-catatan"
                value={catatan}
                onChange={(event) => {
                  setCatatan(event.target.value);
                  setCatatanError('');
                }}
                placeholder="Masukkan catatan penolakan"
                disabled={verifying}
                aria-invalid={Boolean(catatanError)}
              />
              {catatanError && (
                <p role="alert" className="text-xs text-destructive">
                  {catatanError}
                </p>
              )}
            </div>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setRejectionOpen(false)}
                disabled={verifying}
                className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={verifying}
                className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying ? 'Mengirim...' : 'Kirim Rejected'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {!readOnly && (
        <JenisLayananForm
          key={typeEditorKey}
          kodeIpp={item.kodeIpp ?? ''}
          item={item}
          open={typeEditorOpen}
          onOpenChange={setTypeEditorOpen}
          onSuccess={onRefresh}
        />
      )}

      {!readOnly && (
        <LayananForm
          key={editingLayananKey}
          jenisId={item.id}
          item={editingLayanan ?? undefined}
          open={editingLayanan !== null}
          onOpenChange={(open) => {
            if (!open) setEditingLayanan(null);
          }}
          onSuccess={onRefresh}
        />
      )}

      <Dialog
        open={ajukanTarget !== null}
        onOpenChange={(open) => {
          if (!open) setAjukanTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ajukan layanan</DialogTitle>
            <DialogDescription>
              {`Ajukan layanan ${ajukanTarget?.layanan ?? ''} untuk diproses?`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setAjukanTarget(null)}
              disabled={submitting}
              className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={confirmAjukan}
              disabled={submitting}
              className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Mengajukan...' : 'Ajukan'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {!readOnly && (
        <LayananForm
          key={addLayananKey}
          jenisId={item.id}
          open={addLayananOpen}
          onOpenChange={setAddLayananOpen}
          onSuccess={onRefresh}
        />
      )}
    </div>
  );
}
