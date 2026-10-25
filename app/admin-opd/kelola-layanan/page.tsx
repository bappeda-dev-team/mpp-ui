'use client';

import { useMemo, useState, type SubmitEvent } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CURRENT_ADMIN_OPD } from '@/lib/admin-opd';
import { useServiceTypes } from '@/hooks/use-service-types';
import { masterOpds } from '@/lib/service-types';
import {
  initialServiceCatalog,
  saveCatalogService,
  removeCatalogServices,
  type ServiceRecord,
} from '@/lib/service-catalog';
import ServiceRelationsEditor, {
  newStandardDraft,
  newScheduleDraft,
  type StandardDraft,
  type ScheduleDraft,
} from '@/components/admin/service-relations-editor';
import {
  SelectionActionPanel,
  SelectionCheckbox,
} from '@/components/admin/selection-controls';
import Pagination from '@/components/pagination';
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
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/components/admin/ui/table';
import { Textarea } from '@/components/admin/ui/textarea';

type ServiceDraft = Omit<ServiceRecord, 'id'> & {
  standards: StandardDraft[];
  schedules: ScheduleDraft[];
};

const emptyDraft: ServiceDraft = {
  serviceTypeId: '',
  serviceName: '',
  description: '',
  quota: 0,
  opensAt: '',
  closesAt: '',
  estimatedDuration: 0,
  standards: [],
  schedules: [],
};

function Field({
  label,
  children,
  className = '',
  htmlFor,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export default function ManageServicesPage() {
  const { serviceTypes } = useServiceTypes();
  const availableServiceTypes = serviceTypes.filter(
    (item) => item.opdId === CURRENT_ADMIN_OPD.id,
  );
  const [catalog, setCatalog] = useState(initialServiceCatalog);
  const serviceRecords = catalog.services;
  const services = useMemo(
    () =>
      serviceRecords.flatMap((service) => {
        const serviceType = serviceTypes.find(
          (item) => item.id === service.serviceTypeId,
        );
        if (!serviceType || serviceType.opdId !== CURRENT_ADMIN_OPD.id)
          return [];
        return [
          {
            ...service,
            standards: catalog.standards
              .filter((item) => item.serviceId === service.id)
              .sort((a, b) => a.order - b.order),
            schedules: catalog.schedules.filter(
              (item) => item.serviceId === service.id,
            ),
            opdId: serviceType.opdId,
            serviceCode: serviceType.code,
            serviceType: serviceType.name,
            agency:
              masterOpds.find((opd) => opd.id === serviceType.opdId)?.name ??
              '',
          },
        ];
      }),
    [serviceRecords, serviceTypes, catalog.standards, catalog.schedules],
  );
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ServiceDraft>(emptyDraft);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailService = services.find((item) => item.id === detailId);
  const draftType = availableServiceTypes.find(
    (item) => item.id === draft.serviceTypeId,
  );

  const filteredServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return services;

    return services.filter((service) =>
      [
        service.id,
        service.serviceTypeId,
        service.opdId,
        service.serviceCode,
        service.serviceType,
        service.agency,
        service.serviceName,
        service.description,
        service.quota,
        service.opensAt,
        service.closesAt,
        service.estimatedDuration,
        ...service.standards.flatMap((item) => [
          item.procedure,
          item.requirements,
        ]),
        ...service.schedules.flatMap((item) => [item.days, item.hours]),
      ].some((value) => String(value).toLowerCase().includes(normalizedQuery)),
    );
  }, [query, services]);

  const pageCount = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleServices = filteredServices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectedServices = services.filter((service) =>
    selectedIds.has(service.id),
  );
  const allSelected =
    filteredServices.length > 0 &&
    filteredServices.every((service) => selectedIds.has(service.id));
  const someSelected =
    filteredServices.some((service) => selectedIds.has(service.id)) &&
    !allSelected;
  const canEdit = selectedServices.length === 1;

  function toggleService(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllServices() {
    setSelectedIds(
      allSelected
        ? new Set()
        : new Set(filteredServices.map((service) => service.id)),
    );
  }

  function updateDraft<K extends keyof ServiceDraft>(
    field: K,
    value: ServiceDraft[K],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function openAddEditor() {
    setEditingId(null);
    setDraft({
      ...emptyDraft,
      standards: [newStandardDraft(1)],
      schedules: [newScheduleDraft()],
    });
    setEditorOpen(true);
  }

  function openEditEditor() {
    const service = selectedServices[0];
    if (!service || selectedServices.length !== 1) return;

    const record = serviceRecords.find((item) => item.id === service.id);
    if (!record) return;
    const { id: _id, ...serviceDraft } = record;
    setEditingId(service.id);
    setDraft({
      ...serviceDraft,
      standards: service.standards.length
        ? service.standards.map(({ serviceId: _serviceId, ...item }) => item)
        : [newStandardDraft(1)],
      schedules: service.schedules.length
        ? service.schedules.map(({ serviceId: _serviceId, ...item }) => item)
        : [newScheduleDraft()],
    });
    setEditorOpen(true);
  }

  function saveService(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftType) {
      toast.error('Pilih jenis layanan dari master untuk OPD Anda.');
      return;
    }

    if (
      !draft.serviceName.trim() ||
      !draft.description.trim() ||
      draft.standards.length === 0 ||
      draft.schedules.length === 0 ||
      draft.standards.some(
        (item) =>
          !item.procedure.trim() ||
          !item.requirements.trim() ||
          !Number.isInteger(item.duration) ||
          item.duration < 1,
      ) ||
      draft.schedules.some((item) => !item.days.trim() || !item.hours.trim())
    ) {
      toast.error('Lengkapi detail, standar, dan jadwal layanan.');
      return;
    }
    const nextNumber =
      Math.max(
        0,
        ...serviceRecords.map((item) => Number(item.id.replace('LYN-', ''))),
      ) + 1;
    const id = editingId ?? 'LYN-' + String(nextNumber).padStart(3, '0');
    const { standards, schedules, ...serviceDraft } = draft;
    const service = {
      ...serviceDraft,
      id,
      serviceName: draft.serviceName.trim(),
      description: draft.description.trim(),
    };
    setCatalog((current) =>
      saveCatalogService(
        current,
        service,
        standards.map((item, index) => ({
          ...item,
          serviceId: id,
          order: index + 1,
          procedure: item.procedure.trim(),
          requirements: item.requirements.trim(),
        })),
        schedules.map((item) => ({
          ...item,
          serviceId: id,
          days: item.days.trim(),
          hours: item.hours.trim(),
        })),
      ),
    );
    setSelectedIds(new Set());
    setQuery('');
    setPage(1);
    setEditorOpen(false);
    toast.success(
      editingId ? 'Layanan berhasil diubah' : 'Layanan berhasil ditambahkan',
      {
        description:
          draft.serviceName + ' beserta standar dan jadwalnya telah disimpan.',
      },
    );
  }

  function deleteSelected() {
    if (selectedServices.length === 0) return;

    const selectedCount = selectedServices.length;
    const remainingCount = services.length - selectedCount;
    const nextPageCount = Math.max(1, Math.ceil(remainingCount / pageSize));
    setCatalog((current) => removeCatalogServices(current, selectedIds));
    setSelectedIds(new Set());
    setPage((current) => Math.min(current, nextPageCount));
    setDeleteDialogOpen(false);
    toast.success(
      selectedCount === 1
        ? 'Layanan berhasil dihapus'
        : `${selectedCount} layanan berhasil dihapus`,
    );
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">
            Kelola Layanan
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Kelola layanan, standar, dan jadwal pelayanan OPD berdasarkan master
            jenis layanan.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddEditor}
          className="interactive inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
        >
          <Plus size={16} aria-hidden="true" /> Tambah Layanan
        </button>
      </header>

      <section
        className="border-table-nav-border! overflow-hidden rounded-xl border bg-white"
        aria-label="Daftar layanan"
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
                setSelectedIds(new Set());
                setPage(1);
              }}
              placeholder="Cari layanan, jenis layanan, atau OPD"
              className="h-9 w-full rounded-lg border border-border bg-white pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
              aria-label="Cari layanan"
            />
          </div>

          <span className="text-xs text-muted-foreground" aria-live="polite">
            <strong className="font-semibold text-foreground">
              {filteredServices.length}
            </strong>{' '}
            layanan
          </span>
        </div>

        <SelectionActionPanel
          selectedCount={selectedServices.length}
          itemLabel="layanan"
          onClear={() => setSelectedIds(new Set())}
        >
          <button
            type="button"
            onClick={openEditEditor}
            disabled={!canEdit}
            title={
              canEdit ? 'Ubah layanan dipilih' : 'Pilih tepat satu layanan'
            }
            className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-primary bg-white px-3 text-xs font-semibold text-primary disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground disabled:opacity-60"
          >
            <Pencil size={13} aria-hidden="true" /> Ubah
          </button>
          <button
            type="button"
            onClick={() => setDeleteDialogOpen(true)}
            className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 size={13} aria-hidden="true" /> Hapus
          </button>
        </SelectionActionPanel>

        <Table className="min-w-512.5">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <ThSelect>
                <SelectionCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={filteredServices.length === 0}
                  onChange={toggleAllServices}
                  label={
                    allSelected
                      ? 'Batalkan pilihan semua layanan'
                      : 'Pilih semua layanan'
                  }
                />
              </ThSelect>
              <ThNumber>No.</ThNumber>
              <Th>ID layanan</Th>
              <Th>Kode layanan</Th>
              <Th>Jenis layanan</Th>
              <Th>OPD</Th>
              <Th>Nama layanan</Th>
              <Th>Deskripsi</Th>
              <Th className="text-center">Kuota</Th>
              <Th className="text-center">Jam aktif</Th>
              <Th className="text-center">Jam tutup</Th>
              <Th className="text-center">Estimasi durasi</Th>
              <Th>Standar layanan</Th>
              <Th>Jadwal layanan</Th>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleServices.length === 0 && <EmptyState colSpan={14} />}
            {visibleServices.map((service, index) => (
              <TableRow
                key={service.id}
                data-state={
                  selectedIds.has(service.id) ? 'selected' : undefined
                }
                className="data-[state=selected]:bg-[#eff7f4]"
              >
                <TdSelect>
                  <SelectionCheckbox
                    checked={selectedIds.has(service.id)}
                    onChange={() => toggleService(service.id)}
                    label={`Pilih ${service.serviceName}`}
                  />
                </TdSelect>
                <TdNumber>{(currentPage - 1) * pageSize + index + 1}</TdNumber>
                <Td mono className="font-semibold">
                  {service.id}
                </Td>
                <Td mono>{service.serviceCode}</Td>
                <Td className="min-w-56">
                  <span className="block font-medium">
                    {service.serviceType}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {service.serviceTypeId}
                  </span>
                </Td>
                <Td className="min-w-44">
                  <span className="block font-medium">{service.agency}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                    {service.opdId}
                  </span>
                </Td>
                <Td className="min-w-64 font-medium">{service.serviceName}</Td>
                <Td className="min-w-80 whitespace-normal leading-5">
                  {service.description}
                </Td>
                <Td mono className="text-center">
                  {service.quota}
                </Td>
                <Td mono className="text-center">
                  {service.opensAt}
                </Td>
                <Td mono className="text-center">
                  {service.closesAt}
                </Td>
                <Td className="text-center">
                  {service.estimatedDuration} menit
                </Td>
                <Td className="min-w-40">
                  <button
                    type="button"
                    onClick={() => setDetailId(service.id)}
                    className="interactive text-left text-sm font-semibold text-primary underline underline-offset-4"
                    aria-label={'Lihat standar ' + service.serviceName}
                  >
                    {service.standards.length} tahap · Lihat detail
                  </button>
                </Td>
                <Td className="min-w-52 space-y-2">
                  {service.schedules.map((schedule) => (
                    <div key={schedule.id}>
                      <span className="block font-medium">{schedule.days}</span>
                      <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                        {schedule.hours}
                      </span>
                    </div>
                  ))}
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={filteredServices.length}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </section>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <form onSubmit={saveService}>
            <DialogHeader>
              <DialogTitle>
                {editingId ? 'Ubah Layanan' : 'Tambah Layanan'}
              </DialogTitle>
              <DialogDescription>
                Pilih jenis layanan dari master, lalu lengkapi detail, standar,
                dan jadwal pelayanan.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="service-type">Jenis layanan</Label>
                <select
                  id="service-type"
                  required
                  value={draft.serviceTypeId}
                  onChange={(event) =>
                    updateDraft('serviceTypeId', event.target.value)
                  }
                  className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                >
                  <option value="">Pilih jenis layanan</option>
                  {availableServiceTypes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.code}
                    </option>
                  ))}
                </select>
                {availableServiceTypes.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Belum ada jenis layanan untuk OPD ini. Hubungi Super Admin
                    untuk menambahkannya.
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="service-code">Kode layanan</Label>
                <Input
                  id="service-code"
                  readOnly
                  value={draftType?.code ?? ''}
                  placeholder="Mengikuti jenis layanan"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="service-opd">OPD</Label>
                <Input
                  id="service-opd"
                  readOnly
                  value={CURRENT_ADMIN_OPD.name}
                />
              </div>
              <Field label="Nama layanan" htmlFor="service-name">
                <Input
                  id="service-name"
                  required
                  value={draft.serviceName}
                  onChange={(event) =>
                    updateDraft('serviceName', event.target.value)
                  }
                />
              </Field>
              <Field
                label="Deskripsi"
                htmlFor="service-description"
                className="sm:col-span-2"
              >
                <Textarea
                  id="service-description"
                  required
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft('description', event.target.value)
                  }
                />
              </Field>
              <Field label="Kuota" htmlFor="service-quota">
                <Input
                  id="service-quota"
                  required
                  min={1}
                  type="number"
                  value={draft.quota || ''}
                  onChange={(event) =>
                    updateDraft('quota', Number(event.target.value))
                  }
                />
              </Field>
              <Field label="Estimasi durasi (menit)" htmlFor="service-duration">
                <Input
                  id="service-duration"
                  required
                  min={1}
                  type="number"
                  value={draft.estimatedDuration || ''}
                  onChange={(event) =>
                    updateDraft('estimatedDuration', Number(event.target.value))
                  }
                />
              </Field>
              <Field label="Jam aktif" htmlFor="service-opens">
                <Input
                  id="service-opens"
                  required
                  type="time"
                  value={draft.opensAt.replace('.', ':')}
                  onChange={(event) =>
                    updateDraft('opensAt', event.target.value.replace(':', '.'))
                  }
                />
              </Field>
              <Field label="Jam tutup" htmlFor="service-closes">
                <Input
                  id="service-closes"
                  required
                  type="time"
                  value={draft.closesAt.replace('.', ':')}
                  onChange={(event) =>
                    updateDraft(
                      'closesAt',
                      event.target.value.replace(':', '.'),
                    )
                  }
                />
              </Field>
            </div>
            <ServiceRelationsEditor
              standards={draft.standards}
              schedules={draft.schedules}
              onStandardsChange={(value) => updateDraft('standards', value)}
              onSchedulesChange={(value) => updateDraft('schedules', value)}
            />

            <DialogFooter>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="interactive h-9 rounded-lg border border-border bg-white px-4 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="interactive h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[#1e514a]"
              >
                {editingId ? 'Simpan Perubahan' : 'Tambah Layanan'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(detailService)}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{detailService?.serviceName}</DialogTitle>
            <DialogDescription>
              {detailService?.agency} · {detailService?.serviceType}
            </DialogDescription>
          </DialogHeader>
          <section className="space-y-3" aria-label="Standar layanan">
            <h3 className="text-base font-semibold">Standar layanan</h3>
            {detailService?.standards.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Belum ada standar layanan.
              </p>
            )}
            {detailService?.standards.map((standard) => (
              <div
                key={standard.id}
                className="space-y-2 border-b border-border pb-3"
              >
                <h4 className="font-semibold">
                  {standard.order}. {standard.procedure}
                </h4>
                <p className="text-xs text-muted-foreground">
                  Durasi: {standard.duration} menit
                </p>
                <p className="text-xs font-semibold">Persyaratan</p>
                <p className="whitespace-pre-line text-sm leading-6">
                  {standard.requirements}
                </p>
              </div>
            ))}
          </section>
          <section className="space-y-3" aria-label="Jadwal layanan">
            <h3 className="text-base font-semibold">Jadwal layanan</h3>
            {detailService?.schedules.map((schedule) => (
              <div
                key={schedule.id}
                className="flex flex-wrap justify-between gap-2 border-b border-border pb-2 text-sm"
              >
                <span>{schedule.days}</span>
                <span className="font-mono">{schedule.hours}</span>
              </div>
            ))}
          </section>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus layanan dipilih?</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedServices.length} layanan akan dihapus dari daftar. Aksi
              ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteSelected}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Hapus {selectedServices.length} layanan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
