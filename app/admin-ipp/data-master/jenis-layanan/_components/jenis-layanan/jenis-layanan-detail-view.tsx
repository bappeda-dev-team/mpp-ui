'use client';

import Link from 'next/link';
import { Fragment, useState, type SubmitEvent } from 'react';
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
  Trash2,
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
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import type {
  JenisLayananByIpp,
  LayananByJenis,
} from '@/services/jenis-layanan.service';
import { submitJenisLayananAction } from '../../actions';
import LayananForm from './jenis-layanan-form';
import { TataCaraContent } from './jenis-layanan-tata-cara-ckeditor';

const outlineButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const dangerButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600';
const primaryButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const emptyTypeDraft = { code: '', name: '' };

export default function JenisLayananDetail({
  item,
  layanan,
  onRefresh,
}: {
  item: JenisLayananByIpp;
  layanan: LayananByJenis[];
  onRefresh?: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [typeEditorOpen, setTypeEditorOpen] = useState(false);
  const [typeDraft, setTypeDraft] = useState(emptyTypeDraft);
  const [typeError, setTypeError] = useState('');
  const [addLayananOpen, setAddLayananOpen] = useState(false);
  const [addLayananKey, setAddLayananKey] = useState(0);
  const [ajukanTarget, setAjukanTarget] = useState<LayananByJenis | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const listHref = '/admin-ipp/data-master/jenis-layanan';

  function unavailable(action: string) {
    toast('Penyimpanan belum tersedia', {
      description: `Endpoint ${action} belum tersedia di backend.`,
    });
  }

  function openTypeEditor() {
    setTypeDraft({ code: item.kodeGerai, name: item.jenisLayanan });
    setTypeError('');
    setTypeEditorOpen(true);
  }

  function saveType(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!typeDraft.code.trim() || !typeDraft.name.trim()) {
      setTypeError('Isi kode dan nama jenis layanan.');
      return;
    }
    setTypeEditorOpen(false);
    unavailable('ubah jenis layanan');
  }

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
              {item.jenisLayanan} . {item.kodeGerai} ·{' '} {item.namaIpp} · {layanan.length} layanan
            </h1>
            <p className="mt-2 font-bold tracking-wider text-sm text-foreground/75">
              Kuota {item.kuota} pemohon · Jam aktif{' '}
              {item.jadwal[0]?.jamBuka ?? '-'} · Jam tutup{' '}
              {item.jadwal[0]?.jamTutup ?? '-'} · Estimasi durasi{' '}
              {layanan[0]?.estimasiDurasi ?? '-'} menit
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openTypeEditor} className={outlineButton}>
              <Pencil size={15} aria-hidden="true" /> Ubah jenis
            </button>
            <button
              type="button"
              onClick={() => unavailable('hapus jenis layanan')}
              className={dangerButton}
            >
              <Trash2 size={15} aria-hidden="true" /> Hapus jenis
            </button>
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
              Pilih layanan untuk melihat deskripsi, standar layanan, dan jadwal.
            </p>
          </div>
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
                        <Td className={`px-5 py-4 ${expanded ? 'border-b-0!' : ''}`}>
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
                        <Td className={`px-5 py-4 ${expanded ? 'border-b-0!' : ''}`}>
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
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            unavailable('ubah layanan')
                                          }
                                          className={outlineButton}
                                        >
                                          <Pencil size={15} aria-hidden="true" />{' '}
                                          Ubah layanan
                                        </button>
                                      </div>
                                    </div>

                                    <div className="rounded-lg border border-primary/15 bg-white p-4 text-foreground">
                                      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-primary uppercase">
                                        <FileText size={15} aria-hidden="true" />
                                        Deskripsi
                                      </p>
                                      <p className="mt-1 text-sm leading-6">
                                        {entry.deskripsi || '-'}
                                      </p>
                                    </div>

                                    <div className="grid gap-6 lg:grid-cols-2">
                                      <section aria-label={`Standar ${entry.layanan}`}>
                                        <h4 className="flex items-center gap-2 font-semibold text-primary-foreground">
                                          <ClipboardList
                                            size={17}
                                            aria-hidden="true"
                                          />
                                          Standar layanan
                                        </h4>
                                        <TataCaraContent
                                          value={entry.standarPelayanan.tataCara}
                                        />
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
                                                  <th scope="col" className="px-4 py-3">
                                                    Hari
                                                  </th>
                                                  <th scope="col" className="px-4 py-3">
                                                    Jam
                                                  </th>
                                                </tr>
                                              </thead>
                                              <tbody className="divide-y divide-border">
                                                {entry.jadwal.map((j) => (
                                                  <tr key={`${j.hari}-${j.jamBuka}`}>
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

                                    <div className="flex justify-center">
                                      {submitted ? (
                                        <p className="inline-flex h-10 items-center justify-center rounded-lg border border-primary/30 bg-white px-6 text-sm font-semibold text-primary">
                                          Layanan ini sudah diajukan, tunggu
                                          verifikasi dari super admin
                                        </p>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setAjukanTarget(entry)}
                                          className="interactive inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-white px-6 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                          <Send size={16} aria-hidden="true" />{' '}
                                          Ajukan layanan
                                        </button>
                                      )}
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
      </section>

      <Dialog open={typeEditorOpen} onOpenChange={setTypeEditorOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={saveType}>
            <DialogHeader>
              <DialogTitle>Ubah Jenis Layanan</DialogTitle>
              <DialogDescription>
                {`Ubah kode atau nama jenis gerai untuk ${item.namaIpp}.`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-5">
              <div className="space-y-1.5">
                <Label htmlFor="type-code">Kode Gerai</Label>
                <Input
                  id="type-code"
                  required
                  maxLength={30}
                  value={typeDraft.code}
                  onChange={(e) => {
                    setTypeDraft((c) => ({ ...c, code: e.target.value }));
                    setTypeError('');
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="type-name">Nama jenis layanan</Label>
                <Input
                  id="type-name"
                  required
                  maxLength={150}
                  value={typeDraft.name}
                  onChange={(e) => {
                    setTypeDraft((c) => ({ ...c, name: e.target.value }));
                    setTypeError('');
                  }}
                />
              </div>
              {typeError && (
                <p role="alert" className="text-xs text-destructive">
                  {typeError}
                </p>
              )}
            </div>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setTypeEditorOpen(false)}
                className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
              >
                Simpan Jenis Layanan
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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

      <LayananForm
        key={addLayananKey}
        jenisId={item.id}
        open={addLayananOpen}
        onOpenChange={setAddLayananOpen}
        onSuccess={onRefresh}
      />
    </div>
  );
}
