'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type SubmitEvent,
} from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  CalendarDays,
  Download,
  FileSpreadsheet,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/admin/ui/alert-dialog';
import { Button } from '@/components/admin/ui/button';
import { Calendar } from '@/components/admin/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/admin/ui/dialog';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/admin/ui/popover';
import { getLocalTimeZone } from '@/lib/date';
import OssMonthPicker from './oss-month-picker';
import OssTable, { getSlaStatus, type OssRow } from './oss-table';

const endpoint = '/api/admin-ipp/oss';
const numberFormat = new Intl.NumberFormat('id-ID');
const percentFormat = new Intl.NumberFormat('id-ID', {
  style: 'percent',
  maximumFractionDigits: 1,
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function request(path: string, fallback: string, options?: RequestInit) {
  const response = await fetch(`${endpoint}${path}`, {
    ...options,
    cache: 'no-store',
  });
  const result: unknown = await response.json().catch(() => null);
  const payload = isRecord(result) ? result : null;

  if (
    options?.method === undefined &&
    (response.status === 404 || payload?.success === false) &&
    typeof payload?.message === 'string' &&
    /^data OSS untuk bulan tersebut tidak ditemukan[.!]?$/i.test(
      payload.message.trim(),
    )
  ) {
    return { rows: [] };
  }

  if (!response.ok || payload?.success === false) {
    throw new Error(
      typeof payload?.message === 'string' && payload.message
        ? payload.message
        : fallback,
    );
  }

  return result;
}

function toInputDate(value: string) {
  const date = value.trim();
  if (/^\d{4}-\d{2}-\d{2}(?:$|[T ])/.test(date)) return date.slice(0, 10);
  if (/^\d{2}-\d{2}-\d{4}$/.test(date))
    return date.split('-').reverse().join('-');
  return '';
}

function parseRows(result: unknown, month: string): OssRow[] {
  const data = isRecord(result) && 'data' in result ? result.data : result;
  const rows: unknown = isRecord(data) ? data.rows : data;
  if (!Array.isArray(rows))
    throw new Error('Format daftar data OSS tidak dikenali.');

  if (
    isRecord(data) &&
    typeof data.bulan === 'string' &&
    data.bulan !== month
  ) {
    return [];
  }

  return rows.map((row: unknown) => {
    if (!isRecord(row))
      throw new Error('Format baris data OSS tidak dikenali.');
    const { id, tanggalTerbit, tanggal_terbit, values, ...fields } = row;
    if ((typeof id !== 'number' && typeof id !== 'string') || id === '') {
      throw new Error('ID baris data OSS tidak ditemukan.');
    }

    const cells = Object.fromEntries(
      Object.entries(isRecord(values) ? values : fields).flatMap(
        ([key, value]) => {
          if (value == null) return [[key, '']];
          if (
            typeof value === 'string' ||
            typeof value === 'number' ||
            typeof value === 'boolean'
          ) {
            return [[key, String(value)]];
          }
          return [];
        },
      ),
    );
    const rawDate = cells['Tanggal Terbit'] ?? tanggalTerbit ?? tanggal_terbit;
    const date = typeof rawDate === 'string' ? rawDate : '';
    const inputDate = toInputDate(date);

    return {
      id: String(id),
      tanggalTerbit: inputDate
        ? inputDate.split('-').reverse().join('-')
        : date,
      cells,
    };
  });
}

export default function StandarProsedurView() {
  const [rows, setRows] = useState<OssRow[]>([]);
  const slaSummary = useMemo(() => {
    let compliant = 0;
    let assessed = 0;

    for (const row of rows) {
      const status = getSlaStatus(row);
      if (status === null) continue;
      assessed += 1;
      if (status === 'compliant') compliant += 1;
    }

    return { compliant, assessed };
  }, [rows]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState<
    'import' | 'edit' | 'delete' | 'download' | null
  >(null);
  const [month, setMonth] = useState(() => getLocalTimeZone().slice(0, 7));
  const [dataMonth, setDataMonth] = useState(month);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const dataMonthLabel = format(parseISO(dataMonth), 'MMMM yyyy', {
    locale: id,
  });
  const [importOpen, setImportOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [rowToEdit, setRowToEdit] = useState<OssRow | null>(null);
  const [date, setDate] = useState<Date>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadRows() {
      const fallback = 'Gagal memuat data OSS.';
      try {
        const result = await request(
          `?bulan=${encodeURIComponent(dataMonth)}`,
          fallback,
          {
            signal: controller.signal,
          },
        );
        if (!controller.signal.aborted) setRows(parseRows(result, dataMonth));
      } catch (error) {
        if (!controller.signal.aborted)
          setLoadError(error instanceof Error ? error.message : fallback);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadRows();
    return () => controller.abort();
  }, [dataMonth, revision]);

  function refreshRows() {
    setLoading(true);
    setLoadError('');
    setRevision((value) => value + 1);
  }

  async function importFile(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!month) {
      setUploadError('Pilih bulan impor terlebih dahulu.');
      return;
    }

    const form = event.currentTarget;
    const body = new FormData(form);
    body.set('bulan', month);
    const file = body.get('file');
    if (
      !(file instanceof File) ||
      !/\.xlsx$/i.test(file.name) ||
      file.size === 0
    ) {
      setUploadError('Pilih file Excel (.xlsx) yang berisi data.');
      return;
    }

    setPending('import');
    setUploadError('');
    const fallback = 'Gagal mengimpor file Excel.';
    try {
      await request('/import', fallback, { method: 'POST', body });
      setImportOpen(false);
      toast.success('File Excel berhasil diimpor.');
      if (dataMonth !== month) setRows([]);
      setDataMonth(month);
      refreshRows();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : fallback);
    } finally {
      setPending(null);
    }
  }

  async function saveDate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !rowToEdit || !date) return;

    setPending('edit');
    setEditError('');
    const fallback = 'Gagal menyimpan Tanggal Terbit.';
    try {
      await request(
        `/rows/${encodeURIComponent(rowToEdit.id)}/tanggal-terbit`,
        fallback,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tanggalTerbit: format(date, 'dd-MM-yyyy'),
          }),
        },
      );
      setRowToEdit(null);
      toast.success('Tanggal Terbit berhasil diperbarui.');
      refreshRows();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : fallback);
    } finally {
      setPending(null);
    }
  }

  async function downloadMonth() {
    if (pending || loading || loadError || rows.length === 0) return;

    setPending('download');
    const fallback = 'Gagal mengunduh PDF OSS.';
    try {
      const query = new URLSearchParams({ bulan: dataMonth });
      const response = await fetch(`${endpoint}/download?${query}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        const result: unknown = await response.json().catch(() => null);
        throw new Error(
          isRecord(result) &&
            typeof result.message === 'string' &&
            result.message
            ? result.message
            : fallback,
        );
      }

      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `oss-${dataMonth}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : fallback);
    } finally {
      setPending(null);
    }
  }

  async function deleteMonth() {
    if (!deleteOpen || pending || loading || loadError || rows.length === 0)
      return;

    setPending('delete');
    setDeleteError('');
    const fallback = 'Gagal menghapus data OSS.';
    try {
      await request(`?bulan=${encodeURIComponent(dataMonth)}`, fallback, {
        method: 'DELETE',
      });
      setDeleteOpen(false);
      setRows([]);
      toast.success(`Data OSS untuk ${dataMonthLabel} berhasil dihapus.`);
      refreshRows();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : fallback);
    } finally {
      setPending(null);
    }
  }

  const openDateEditor = useCallback((row: OssRow) => {
    const issuedDate = parseISO(toInputDate(row.tanggalTerbit));
    setDate(isValid(issuedDate) ? issuedDate : undefined);
    setCalendarOpen(false);
    setEditError('');
    setRowToEdit(row);
  }, []);

  return (
    <div className="min-w-0 space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          Data Kesesuaian Standar Operasional Prosedur
        </h1>
        <Dialog
          open={importOpen}
          onOpenChange={(open) => {
            if (pending) return;
            if (open) {
              setMonth(dataMonth);
              setFileName('');
              setUploadError('');
            }
            setImportOpen(open);
          }}
        >
          <DialogTrigger
            render={
              <Button
                type="button"
                size="lg"
                className="w-full shrink-0 sm:w-auto"
              />
            }
          >
            <Upload aria-hidden="true" /> Impor Excel
          </DialogTrigger>
          <DialogContent showCloseButton={false}>
            <form onSubmit={importFile}>
              <DialogHeader>
                <DialogTitle>Impor Data OSS</DialogTitle>
                <DialogDescription>
                  Pilih bulan tujuan dan file Excel (.xlsx) yang akan diimpor.
                </DialogDescription>
              </DialogHeader>
              <fieldset disabled={pending !== null} className="space-y-4 py-5">
                <OssMonthPicker
                  value={month}
                  disabled={pending !== null}
                  onChange={(value) => {
                    setMonth(value);
                    setUploadError('');
                  }}
                />
                <div className="space-y-1.5">
                  <Label htmlFor="oss-file">File Excel (.xlsx)</Label>
                  <div className="flex items-center gap-3 rounded-lg border bg-background p-2">
                    <Input
                      id="oss-file"
                      name="file"
                      type="file"
                      accept=".xlsx"
                      aria-describedby="oss-file-name"
                      className="peer sr-only"
                      onChange={(event) => {
                        setFileName(event.currentTarget.files?.[0]?.name ?? '');
                        setUploadError('');
                      }}
                    />
                    <label
                      htmlFor="oss-file"
                      className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:pointer-events-none peer-disabled:opacity-50"
                    >
                      <FileSpreadsheet
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      Pilih file
                    </label>
                    <span
                      id="oss-file-name"
                      className="min-w-0 break-all text-sm text-muted-foreground"
                      aria-live="polite"
                    >
                      {fileName || 'Belum ada file dipilih'}
                    </span>
                  </div>
                </div>
                {uploadError && (
                  <p role="alert" className="text-sm text-destructive">
                    {uploadError}
                  </p>
                )}
              </fieldset>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending !== null}
                  onClick={() => setImportOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={pending !== null}>
                  <Upload aria-hidden="true" />
                  {pending === 'import' ? 'Mengimpor…' : 'Impor Excel'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <section
        aria-labelledby="oss-data-heading"
        className="min-w-0 rounded-xl border bg-card shadow-sm"
      >
        <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileSpreadsheet className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="oss-data-heading" className="text-base font-semibold">
                Daftar Perizinan OSS
              </h2>
              {!loading && !loadError && (
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="text-muted-foreground">
                    {numberFormat.format(rows.length)} data perizinan
                  </span>
                  {slaSummary.assessed > 0 ? (
                    <span className="ml-2 inline-flex flex-wrap items-center gap-x-1.5">
                      <span className="rounded-md bg-primary/10 px-2.5 py-1 text-base font-semibold text-primary">
                        SLA{' '}
                        {percentFormat.format(
                          slaSummary.compliant / slaSummary.assessed,
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {numberFormat.format(slaSummary.compliant)} dari{' '}
                        {numberFormat.format(slaSummary.assessed)} dinilai
                      </span>
                    </span>
                  ) : (
                    rows.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        SLA belum dinilai
                      </span>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-end">
            <div className="w-full sm:w-52">
              <OssMonthPicker
                id="oss-data-month"
                label="Bulan data OSS"
                value={dataMonth}
                disabled={pending !== null || deleteOpen}
                onChange={(value) => {
                  if (value === dataMonth) return;
                  setRows([]);
                  setLoadError('');
                  setLoading(true);
                  setDataMonth(value);
                }}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={
                pending !== null ||
                loading ||
                Boolean(loadError) ||
                rows.length === 0
              }
              onClick={downloadMonth}
            >
              <Download aria-hidden="true" />
              {pending === 'download' ? 'Mengunduh…' : 'Unduh PDF'}
            </Button>
            <AlertDialog
              open={deleteOpen}
              onOpenChange={(open) => {
                if (pending) return;
                setDeleteError('');
                setDeleteOpen(open);
              }}
            >
              <AlertDialogTrigger
                render={
                  <Button type="button" variant="destructive" size="lg" />
                }
                disabled={
                  pending !== null ||
                  loading ||
                  Boolean(loadError) ||
                  rows.length === 0
                }
              >
                <Trash2 aria-hidden="true" /> Hapus Data
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Hapus data OSS {dataMonthLabel}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Semua data OSS untuk periode ini akan dihapus, termasuk
                    baris yang tersembunyi oleh filter.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                {deleteError && (
                  <p role="alert" className="text-sm text-destructive">
                    {deleteError}
                  </p>
                )}
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={pending === 'delete'}>
                    Batal
                  </AlertDialogCancel>
                  <AlertDialogAction
                    type="button"
                    variant="destructive"
                    disabled={pending !== null}
                    onClick={deleteMonth}
                  >
                    {pending === 'delete' ? 'Menghapus…' : 'Hapus Data'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <OssTable
          rows={rows}
          monthLabel={dataMonthLabel}
          loading={loading}
          error={loadError}
          editingDisabled={pending !== null || loading || Boolean(loadError)}
          onRetry={refreshRows}
          onEdit={openDateEditor}
        />
      </section>

      <Dialog
        open={rowToEdit !== null}
        onOpenChange={(open) => {
          if (!open && pending !== 'edit') setRowToEdit(null);
        }}
      >
        <DialogContent showCloseButton={false}>
          <form onSubmit={saveDate}>
            <DialogHeader>
              <DialogTitle>Edit Tanggal Terbit</DialogTitle>
              <DialogDescription>
                Pilih tanggal terbit untuk baris ini.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-5">
              <Label id="oss-issued-date-label" htmlFor="oss-issued-date">
                Tanggal Terbit
              </Label>
              <Popover
                open={calendarOpen && rowToEdit !== null}
                onOpenChange={setCalendarOpen}
              >
                <PopoverTrigger
                  id="oss-issued-date"
                  aria-labelledby="oss-issued-date-label oss-issued-date-value"
                  disabled={pending === 'edit'}
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-start"
                    />
                  }
                >
                  <CalendarDays
                    aria-hidden="true"
                    className="text-muted-foreground"
                  />
                  <span id="oss-issued-date-value">
                    {date
                      ? format(date, 'd MMMM yyyy', { locale: id })
                      : 'Pilih tanggal'}
                  </span>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  aria-label="Pilih Tanggal Terbit"
                  className="w-auto p-0"
                >
                  <Calendar
                    mode="single"
                    locale={id}
                    defaultMonth={date}
                    selected={date}
                    required
                    onSelect={(selectedDate) => {
                      setDate(selectedDate);
                      setEditError('');
                      setCalendarOpen(false);
                    }}
                    className="[--cell-size:--spacing(9)]"
                  />
                </PopoverContent>
              </Popover>
              {editError && (
                <p role="alert" className="text-sm text-destructive">
                  {editError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={pending === 'edit'}
                onClick={() => setRowToEdit(null)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={pending === 'edit' || !date}>
                {pending === 'edit' ? 'Menyimpan…' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
