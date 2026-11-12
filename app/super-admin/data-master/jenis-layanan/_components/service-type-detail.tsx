'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type SubmitEvent,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileText,
  Pencil,
  Plus,
  Timer,
  Trash2,
  UsersRound,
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
import { useServiceTypes } from '@/hooks/use-service-types';
import { useServiceCatalog } from '@/hooks/use-service-catalog';
import { masterOpds } from '@/lib/service-types';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import type { AdminWorkspace } from '@/components/admin/sidebar-items';
import { validateServiceForm } from '@/lib/service-form';
import StandardProcedureContent from '@/components/admin/standard-procedure-content';
import type { ServiceRecord } from '@/lib/service-catalog';
import ServiceRelationsEditor, {
  newScheduleDraft,
  newStandardDraft,
  type ScheduleDraft,
  type StandardDraft,
} from '@/components/admin/service-relations-editor';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/admin/ui/alert-dialog';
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
import { Textarea } from '@/components/admin/ui/textarea';

type ServiceDraft = Omit<ServiceRecord, 'id'> & {
  standards: StandardDraft[];
  schedules: ScheduleDraft[];
};

const outlineButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const dangerButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600';
const primaryButton =
  'interactive inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function Field({
  label,
  htmlFor,
  children,
  className = '',
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export default function ServiceTypeDetail({
  serviceTypeId,
  workspace,
}: {
  serviceTypeId: string;
  workspace: AdminWorkspace;
}) {
  const router = useRouter();
  const listHref = `/${workspace}/data-master/jenis-layanan`;
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const { serviceTypes, saveServiceType, deleteServiceType } =
    useServiceTypes();
  const { catalog, saveService, removeServices } = useServiceCatalog();
  const shouldReduceMotion = useReducedMotion();
  const serviceType = serviceTypes.find(
    (item) =>
      item.id === serviceTypeId &&
      (workspace === 'super-admin' || item.opdId === CURRENT_ADMIN_OPD.id),
  );
  const agency = masterOpds.find((item) => item.id === serviceType?.opdId);
  const services = catalog.services.filter(
    (service) => service.serviceTypeId === serviceTypeId,
  );
  const [typeEditorOpen, setTypeEditorOpen] = useState(false);
  const [typeCode, setTypeCode] = useState('');
  const [typeName, setTypeName] = useState('');
  const [typeError, setTypeError] = useState('');
  const [typeDeleteOpen, setTypeDeleteOpen] = useState(false);
  const [serviceEditorOpen, setServiceEditorOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft | null>(null);
  const [serviceError, setServiceError] = useState('');
  const [deletingServiceId, setDeletingServiceId] = useState<string | null>(
    null,
  );
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(
    null,
  );
  const pageRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLElement>(null);
  const [preservedPageHeight, setPreservedPageHeight] = useState<number | null>(
    null,
  );
  const [canReleaseHeight, setCanReleaseHeight] = useState(false);
  const deletingService = services.find(
    (item) => item.id === deletingServiceId,
  );

  const releaseUnusedHeight = useCallback(() => {
    const page = pageRef.current;
    const section = servicesRef.current;
    const main = page?.closest<HTMLElement>('#main-content');
    if (!page || !section || !main) return;

    const naturalHeight =
      section.getBoundingClientRect().bottom -
      page.getBoundingClientRect().top +
      32;
    const availableSpace = Math.max(
      0,
      main.scrollHeight - main.scrollTop - main.clientHeight,
    );
    setPreservedPageHeight((current) => {
      if (current === null) return null;
      const next = Math.max(naturalHeight, current - availableSpace);
      return next <= naturalHeight + 1 ? null : next;
    });
  }, []);

  useEffect(() => {
    if (preservedPageHeight === null || !canReleaseHeight) return;
    const main = pageRef.current?.closest<HTMLElement>('#main-content');
    if (!main) return;
    main.addEventListener('scroll', releaseUnusedHeight, { passive: true });
    return () => main.removeEventListener('scroll', releaseUnusedHeight);
  }, [preservedPageHeight, canReleaseHeight, releaseUnusedHeight]);

  function toggleServiceDetail(serviceId: string) {
    if (expandedServiceId !== null) {
      const height = pageRef.current?.getBoundingClientRect().height;
      if (height) setPreservedPageHeight(Math.ceil(height));
      setCanReleaseHeight(false);
    }
    setExpandedServiceId((current) =>
      current === serviceId ? null : serviceId,
    );
  }

  if (!hydrated) {
    return (
      <p className="text-sm text-muted-foreground">Memuat jenis layanan…</p>
    );
  }
  if (!serviceType) {
    return (
      <div className="space-y-5">
        <Link href={listHref} className={outlineButton}>
          <ArrowLeft size={16} aria-hidden="true" /> Kembali ke daftar
        </Link>
        <section className="rounded-xl border border-border bg-white p-8">
          <h1 className="text-2xl font-semibold">
            Jenis layanan tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Periksa kembali ID jenis layanan atau buka daftar master.
          </p>
        </section>
      </div>
    );
  }

  function openTypeEditor() {
    if (!serviceType) return;
    setTypeCode(serviceType.code);
    setTypeName(serviceType.name);
    setTypeError('');
    setTypeEditorOpen(true);
  }

  function submitType(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceType) return;
    const code = typeCode.trim().toUpperCase();
    const name = typeName.trim().replace(/\s+/g, ' ');
    if (!code || !name) {
      setTypeError('Isi kode dan nama jenis layanan.');
      return;
    }
    try {
      saveServiceType({ ...serviceType, code, name });
    } catch {
      setTypeError(
        'Kode atau nama jenis layanan sudah digunakan, atau penyimpanan browser gagal.',
      );
      return;
    }
    setTypeEditorOpen(false);
    toast.success('Jenis layanan berhasil diubah');
  }

  function confirmTypeDelete() {
    if (services.length || !serviceType) return;
    try {
      deleteServiceType(serviceType.id);
    } catch {
      toast.error('Jenis layanan belum terhapus. Coba lagi.');
      return;
    }
    setTypeDeleteOpen(false);
    toast.success('Jenis layanan berhasil dihapus');
    router.replace(listHref);
  }

  function openServiceEditor(service?: ServiceRecord) {
    setEditingServiceId(service?.id ?? null);
    setServiceError('');
    setServiceDraft(
      service
        ? {
            serviceTypeId,
            serviceName: service.serviceName,
            description: service.description,
            quota: service.quota,
            opensAt: service.opensAt,
            closesAt: service.closesAt,
            estimatedDuration: service.estimatedDuration,
            standards: catalog.standards
              .filter((item) => item.serviceId === service.id)
              .map(({ serviceId: _serviceId, ...item }) => item),
            schedules: catalog.schedules
              .filter((item) => item.serviceId === service.id)
              .map(({ serviceId: _serviceId, ...item }) => item),
          }
        : {
            serviceTypeId,
            serviceName: '',
            description: '',
            quota: 0,
            opensAt: '',
            closesAt: '',
            estimatedDuration: 0,
            standards: [newStandardDraft()],
            schedules: [newScheduleDraft()],
          },
    );
    setServiceEditorOpen(true);
  }

  function updateServiceDraft<K extends keyof ServiceDraft>(
    field: K,
    value: ServiceDraft[K],
  ) {
    setServiceDraft((current) =>
      current ? { ...current, [field]: value } : current,
    );
    setServiceError('');
  }

  function submitService(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceDraft || !serviceType) return;
    const validationError = validateServiceForm(serviceDraft);
    if (validationError) {
      setServiceError(validationError);
      return;
    }
    const id =
      editingServiceId ??
      `LYN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { standards, schedules, ...fields } = serviceDraft;
    try {
      saveService(
        {
          ...fields,
          id,
          serviceTypeId,
          serviceName: fields.serviceName.trim(),
          description: fields.description.trim(),
        },
        standards.map((item) => ({ ...item, serviceId: id })),
        schedules.map((item) => ({
          ...item,
          serviceId: id,
          days: item.days.trim(),
          hours: item.hours.trim(),
        })),
        workspace,
      );
    } catch {
      setServiceError('Layanan belum tersimpan. Periksa data dan coba lagi.');
      return;
    }
    setServiceEditorOpen(false);
    toast.success(
      editingServiceId
        ? 'Layanan berhasil diubah'
        : 'Layanan berhasil ditambahkan',
    );
  }

  function confirmServiceDelete() {
    if (!deletingService) return;
    try {
      removeServices(new Set([deletingService.id]));
    } catch {
      toast.error('Layanan belum terhapus. Coba lagi.');
      return;
    }
    setDeletingServiceId(null);
    setExpandedServiceId((current) =>
      current === deletingService.id ? null : current,
    );
    toast.success('Layanan berhasil dihapus');
  }

  return (
    <div
      ref={pageRef}
      className="space-y-6 pb-8"
      style={{
        minHeight: preservedPageHeight ?? undefined,
        overflowAnchor: 'none',
      }}
    >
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
              {serviceType.name}
            </h1>
            <p className="mt-2 text-sm text-foreground/75">
              <span className="font-mono font-semibold text-foreground">
                {serviceType.id}
              </span>{' '}
              · {serviceType.code} · {agency?.name ?? 'IPP tidak tersedia'} ·{' '}
              {services.length} layanan
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openTypeEditor}
              className={outlineButton}
            >
              <Pencil size={15} aria-hidden="true" /> Ubah jenis
            </button>
            <button
              type="button"
              onClick={() => setTypeDeleteOpen(true)}
              className={dangerButton}
            >
              <Trash2 size={15} aria-hidden="true" /> Hapus jenis
            </button>
          </div>
        </div>
      </header>

      <section
        ref={servicesRef}
        className="space-y-4"
        aria-labelledby="services-heading"
      >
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
          <button
            type="button"
            onClick={() => openServiceEditor()}
            className={primaryButton}
          >
            <Plus size={16} aria-hidden="true" /> Tambah layanan
          </button>
        </div>
        {services.length === 0 && (
          <div className="rounded-xl border border-border bg-white p-7">
            <p className="font-semibold">Belum ada layanan dalam jenis ini.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Gunakan Tambah layanan untuk mengisi rincian, standar, dan jadwal.
            </p>
          </div>
        )}
        {services.length > 0 && (
          <div className="border-table-nav-border! overflow-hidden rounded-xl border bg-white">
            <Table className="min-w-170">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <ThNumber>No.</ThNumber>
                  <Th className="w-32 px-5">ID</Th>
                  <Th className="px-5">Nama layanan</Th>
                  <Th className="w-52 px-5">Status</Th>
                  <Th className="w-44 px-5">Aksi</Th>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((service, index) => {
                  const standards = catalog.standards.filter(
                    (item) => item.serviceId === service.id,
                  );
                  const schedules = catalog.schedules.filter(
                    (item) => item.serviceId === service.id,
                  );
                  const status = catalog.statuses[service.id];
                  const expanded = expandedServiceId === service.id;
                  const detailId = `service-detail-${service.id}`;
                  return (
                    <Fragment key={service.id}>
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
                          mono
                          className={`px-5 py-4 text-xs font-semibold text-muted-foreground ${expanded ? 'border-b-0!' : ''}`}
                        >
                          {service.id}
                        </Td>
                        <Td
                          className={`px-5 py-4 font-semibold ${expanded ? 'border-b-0!' : ''}`}
                        >
                          {service.serviceName}
                        </Td>
                        <Td
                          className={`px-5 py-4 ${expanded ? 'border-b-0!' : ''}`}
                        >
                          <Badge
                            className={
                              status === 'pending'
                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                : status === 'approved'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : 'border-red-200 bg-red-50 text-red-700'
                            }
                          >
                            {status === 'pending'
                              ? 'Menunggu verifikasi'
                              : status === 'approved'
                                ? 'Disetujui'
                                : 'Ditolak'}
                          </Badge>
                        </Td>
                        <Td
                          className={`px-5 py-4 ${expanded ? 'border-b-0!' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleServiceDetail(service.id)}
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
                          colSpan={5}
                          aria-label={`Rincian ${service.serviceName}`}
                          aria-hidden={!expanded}
                          className="border-0! bg-[#f7faf8] p-0! whitespace-normal"
                        >
                          <AnimatePresence
                            initial={false}
                            onExitComplete={() => {
                              setCanReleaseHeight(true);
                            }}
                          >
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
                                          Detail layanan · {service.id}
                                        </p>
                                        <h3 className="mt-1 text-lg font-semibold">
                                          {service.serviceName}
                                        </h3>
                                      </div>
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            openServiceEditor(service)
                                          }
                                          className={outlineButton}
                                          aria-label={`Ubah ${service.serviceName}`}
                                        >
                                          <Pencil
                                            size={15}
                                            aria-hidden="true"
                                          />{' '}
                                          Ubah layanan
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setDeletingServiceId(service.id)
                                          }
                                          className={dangerButton}
                                          aria-label={`Hapus ${service.serviceName}`}
                                        >
                                          <Trash2
                                            size={15}
                                            aria-hidden="true"
                                          />{' '}
                                          Hapus layanan
                                        </button>
                                      </div>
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
                                        {service.description}
                                      </p>
                                    </div>
                                    <dl className="grid overflow-hidden rounded-lg border border-primary/15 bg-white text-sm text-foreground sm:grid-cols-2 lg:grid-cols-4">
                                      <div className="min-w-0 p-4">
                                        <dt className="flex items-center gap-2 text-muted-foreground">
                                          <UsersRound
                                            size={16}
                                            aria-hidden="true"
                                          />
                                          Kuota
                                        </dt>
                                        <dd className="mt-1 font-semibold text-primary">
                                          {service.quota} pemohon
                                        </dd>
                                      </div>
                                      <div className="min-w-0 border-t border-border p-4 sm:border-t-0 sm:border-l">
                                        <dt className="flex items-center gap-2 text-muted-foreground">
                                          <Clock3
                                            size={16}
                                            aria-hidden="true"
                                          />
                                          Jam aktif
                                        </dt>
                                        <dd className="mt-1 font-semibold">
                                          {service.opensAt}
                                        </dd>
                                      </div>
                                      <div className="min-w-0 border-t border-border p-4 lg:border-t-0 lg:border-l">
                                        <dt className="flex items-center gap-2 text-muted-foreground">
                                          <Clock3
                                            size={16}
                                            aria-hidden="true"
                                          />
                                          Jam tutup
                                        </dt>
                                        <dd className="mt-1 font-semibold">
                                          {service.closesAt}
                                        </dd>
                                      </div>
                                      <div className="min-w-0 border-t border-border p-4 sm:border-l lg:border-t-0">
                                        <dt className="flex items-center gap-2 text-muted-foreground">
                                          <Timer size={16} aria-hidden="true" />
                                          Estimasi durasi
                                        </dt>
                                        <dd className="mt-1 font-semibold text-primary">
                                          {service.estimatedDuration} menit
                                        </dd>
                                      </div>
                                    </dl>
                                    <div className="grid gap-6 lg:grid-cols-2">
                                      <section
                                        aria-label={`Standar ${service.serviceName}`}
                                      >
                                        <h4 className="flex items-center gap-2 font-semibold text-primary-foreground">
                                          <ClipboardList
                                            size={17}
                                            aria-hidden="true"
                                          />
                                          Standar layanan
                                        </h4>
                                        {standards.length === 0 ? (
                                          <p className="mt-2 text-sm text-white/85">
                                            Belum ada standar layanan.
                                          </p>
                                        ) : (
                                          <div className="mt-3 rounded-lg border border-primary/15 bg-white p-4 text-foreground">
                                            <StandardProcedureContent
                                              value={standards[0].procedure}
                                            />
                                          </div>
                                        )}
                                      </section>
                                      <section
                                        aria-label={`Jadwal ${service.serviceName}`}
                                      >
                                        <h4 className="flex items-center gap-2 font-semibold text-primary-foreground">
                                          <CalendarDays
                                            size={17}
                                            aria-hidden="true"
                                          />{' '}
                                          Jadwal layanan
                                        </h4>
                                        {schedules.length === 0 ? (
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
                                                {schedules.map((schedule) => (
                                                  <tr key={schedule.id}>
                                                    <td className="px-4 py-3">
                                                      {schedule.days}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono font-semibold text-primary">
                                                      {schedule.hours}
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
      </section>

      <Dialog open={typeEditorOpen} onOpenChange={setTypeEditorOpen}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl **:data-[slot=dialog-close]:top-4 **:data-[slot=dialog-close]:right-4 **:data-[slot=dialog-close]:size-9 **:data-[slot=dialog-close]:rounded-lg">
          <form onSubmit={submitType}>
            <DialogHeader className="border-b border-border px-5 py-5 pr-16 sm:px-7 sm:py-6 sm:pr-20">
              <DialogTitle className="text-xl leading-tight font-semibold tracking-[-0.02em]">
                Ubah Jenis Layanan
              </DialogTitle>
              <DialogDescription className="leading-6">
                Ubah kode atau nama jenis layanan untuk {agency?.name}.
              </DialogDescription>
            </DialogHeader>
            <div className="px-5 py-6 sm:px-7 sm:py-7">
              <section aria-labelledby="service-type-information-heading">
                <div className="mb-5 flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                  >
                    1
                  </span>
                  <div>
                    <h3
                      id="service-type-information-heading"
                      className="font-semibold leading-7"
                    >
                      Informasi jenis layanan
                    </h3>
                    <p className="text-sm leading-5 text-muted-foreground">
                      Perbarui kode dan nama yang digunakan pada master layanan.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <Field label="IPP" htmlFor="type-opd">
                    <Input
                      id="type-opd"
                      readOnly
                      tabIndex={-1}
                      className="h-10 cursor-default bg-muted/50 px-3 text-foreground/80"
                      value={agency?.name ?? ''}
                    />
                  </Field>
                  <Field label="Kode layanan" htmlFor="type-code">
                    <Input
                      id="type-code"
                      required
                      maxLength={30}
                      className="h-10 bg-white px-3 font-mono"
                      value={typeCode}
                      onChange={(event) => setTypeCode(event.target.value)}
                    />
                  </Field>
                  <Field label="Nama jenis layanan" htmlFor="type-name">
                    <Input
                      id="type-name"
                      required
                      maxLength={150}
                      className="h-10 bg-white px-3"
                      value={typeName}
                      onChange={(event) => setTypeName(event.target.value)}
                    />
                  </Field>
                </div>
              </section>

              {typeError && (
                <p
                  role="alert"
                  className="mt-5 rounded-lg border border-destructive/25 bg-red-50 px-4 py-3 text-sm font-medium text-destructive"
                >
                  {typeError}
                </p>
              )}
            </div>
            <DialogFooter className="mx-0 mb-0 rounded-none px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={() => setTypeEditorOpen(false)}
                className={`${outlineButton} h-10 px-4`}
              >
                Batal
              </button>
              <button type="submit" className={`${primaryButton} h-10 px-5`}>
                Simpan perubahan
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={serviceEditorOpen} onOpenChange={setServiceEditorOpen}>
        <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden p-0 sm:max-w-4xl **:data-[slot=dialog-close]:top-4 **:data-[slot=dialog-close]:right-4 **:data-[slot=dialog-close]:size-9 **:data-[slot=dialog-close]:rounded-lg">
          <form
            onSubmit={submitService}
            className="flex max-h-[92dvh] min-h-0 flex-col"
          >
            <DialogHeader className="shrink-0 border-b border-border px-5 py-5 pr-16 sm:px-7 sm:py-6 sm:pr-20">
              <DialogTitle className="text-xl leading-tight font-semibold tracking-[-0.02em]">
                {editingServiceId ? 'Ubah Layanan' : 'Tambah Layanan'}
              </DialogTitle>
              <DialogDescription className="max-w-2xl leading-6">
                {serviceType.name} untuk {agency?.name}. Lengkapi informasi,
                standar, dan jadwal pelayanan.
              </DialogDescription>
            </DialogHeader>
            {serviceDraft && (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7 sm:py-7">
                  <section aria-labelledby="service-information-heading">
                    <div className="mb-5 flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                      >
                        1
                      </span>
                      <div>
                        <h3
                          id="service-information-heading"
                          className="font-semibold leading-7"
                        >
                          Informasi layanan
                        </h3>
                        <p className="text-sm leading-5 text-muted-foreground">
                          Isi identitas, kapasitas, dan waktu operasional.
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                      <Field label="Nama layanan" htmlFor="master-service-name">
                        <Input
                          id="master-service-name"
                          required
                          className="h-10 bg-white px-3"
                          value={serviceDraft.serviceName}
                          onChange={(event) =>
                            updateServiceDraft(
                              'serviceName',
                              event.target.value,
                            )
                          }
                        />
                      </Field>
                      <Field label="Kuota" htmlFor="master-service-quota">
                        <Input
                          id="master-service-quota"
                          required
                          type="number"
                          min={1}
                          step={1}
                          className="h-10 bg-white px-3"
                          value={serviceDraft.quota || ''}
                          onChange={(event) =>
                            updateServiceDraft(
                              'quota',
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                      <Field
                        label="Deskripsi"
                        htmlFor="master-service-description"
                        className="sm:col-span-2"
                      >
                        <Textarea
                          id="master-service-description"
                          required
                          className="min-h-24 bg-white px-3 py-2.5 leading-6"
                          value={serviceDraft.description}
                          onChange={(event) =>
                            updateServiceDraft(
                              'description',
                              event.target.value,
                            )
                          }
                        />
                      </Field>
                      <Field
                        label="Estimasi durasi (menit)"
                        htmlFor="master-service-duration"
                      >
                        <Input
                          id="master-service-duration"
                          required
                          type="number"
                          min={1}
                          step={1}
                          className="h-10 bg-white px-3"
                          value={serviceDraft.estimatedDuration || ''}
                          onChange={(event) =>
                            updateServiceDraft(
                              'estimatedDuration',
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Jam aktif" htmlFor="master-service-opens">
                          <Input
                            id="master-service-opens"
                            required
                            inputMode="numeric"
                            maxLength={5}
                            placeholder="09.00"
                            className="h-10 bg-white px-3 tabular"
                            value={serviceDraft.opensAt}
                            onChange={(event) =>
                              updateServiceDraft('opensAt', event.target.value)
                            }
                          />
                        </Field>
                        <Field
                          label="Jam tutup"
                          htmlFor="master-service-closes"
                        >
                          <Input
                            id="master-service-closes"
                            required
                            inputMode="numeric"
                            maxLength={5}
                            placeholder="12.00"
                            className="h-10 bg-white px-3 tabular"
                            value={serviceDraft.closesAt}
                            onChange={(event) =>
                              updateServiceDraft('closesAt', event.target.value)
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  </section>

                  <ServiceRelationsEditor
                    variant="numbered"
                    standards={serviceDraft.standards}
                    schedules={serviceDraft.schedules}
                    onStandardsChange={(value) =>
                      updateServiceDraft('standards', value)
                    }
                    onSchedulesChange={(value) =>
                      updateServiceDraft('schedules', value)
                    }
                  />

                  {serviceError && (
                    <p
                      role="alert"
                      className="mt-5 rounded-lg border border-destructive/25 bg-red-50 px-4 py-3 text-sm font-medium text-destructive"
                    >
                      {serviceError}
                    </p>
                  )}
                </div>
                <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none px-5 py-4 sm:px-7">
                  <button
                    type="button"
                    onClick={() => setServiceEditorOpen(false)}
                    className={`${outlineButton} h-10 px-4`}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className={`${primaryButton} h-10 px-5`}
                  >
                    {editingServiceId ? 'Simpan perubahan' : 'Tambah layanan'}
                  </button>
                </DialogFooter>
              </>
            )}
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={typeDeleteOpen} onOpenChange={setTypeDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {serviceType.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              {services.length > 0
                ? `Jenis ini masih memiliki ${services.length} layanan. Hapus layanan tersebut terlebih dahulu.`
                : 'Jenis layanan ini akan dihapus dari master. Tindakan ini tidak dapat dibatalkan.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={services.length > 0}
              onClick={confirmTypeDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Hapus jenis
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(deletingService)}
        onOpenChange={(open) => {
          if (!open) setDeletingServiceId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Hapus {deletingService?.serviceName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Standar prosedur dan jadwal layanan ini juga akan dihapus.
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmServiceDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Hapus layanan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
