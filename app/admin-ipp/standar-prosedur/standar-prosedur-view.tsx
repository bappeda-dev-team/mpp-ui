'use client';

import { useEffect, useState, type SubmitEvent } from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarDays, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/admin/ui/button';
import { Calendar } from '@/components/admin/ui/calendar';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/admin/ui/popover';
import OssMonthPicker from './oss-month-picker';
import OssTable, { type OssRow } from './oss-table';

const endpoint = '/api/admin-ipp/oss';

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

function parseRows(result: unknown): OssRow[] {
  const data = isRecord(result) && 'data' in result ? result.data : result;
  const rows: unknown = isRecord(data) ? data.rows : data;
  if (!Array.isArray(rows))
    throw new Error('Format daftar data OSS tidak dikenali.');

  return rows.map((row: unknown) => {
    if (!isRecord(row))
      throw new Error('Format baris data OSS tidak dikenali.');
    const { id, tanggalTerbit, tanggal_terbit, ...fields } = row;
    if ((typeof id !== 'number' && typeof id !== 'string') || id === '') {
      throw new Error('ID baris data OSS tidak ditemukan.');
    }

    const rawDate = tanggalTerbit ?? tanggal_terbit;
    const date = typeof rawDate === 'string' ? rawDate : '';
    const inputDate = toInputDate(date);
    const cells = Object.fromEntries(
      Object.entries(fields).flatMap(([key, value]) => {
        if (value == null) return [[key, '']];
        if (
          typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean'
        ) {
          return [[key, String(value)]];
        }
        return [];
      }),
    );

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
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState<'import' | 'edit' | null>(null);
  const [month, setMonth] = useState('');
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
        const result = await request('', fallback, {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setRows(parseRows(result));
      } catch (error) {
        if (!controller.signal.aborted)
          setLoadError(error instanceof Error ? error.message : fallback);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadRows();
    return () => controller.abort();
  }, [revision]);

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
      const fileInput = form.elements.namedItem('file');
      if (fileInput instanceof HTMLInputElement) fileInput.value = '';
      toast.success('File Excel berhasil diimpor.');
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

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-[-0.035em]">
        Data Kesesuaian Standar Operasional Prosedur
      </h1>

      <section
        aria-labelledby="oss-import-heading"
        className="space-y-4 rounded-xl border bg-card p-4 sm:p-5"
      >
        <h2 id="oss-import-heading" className="text-base font-semibold">
          Upload Data OSS
        </h2>
        <form onSubmit={importFile}>
          <fieldset
            disabled={pending !== null}
            className="grid items-end gap-3 md:grid-cols-[12rem_minmax(0,1fr)_auto]"
          >
            <OssMonthPicker
              value={month}
              disabled={pending !== null}
              onChange={(value) => {
                setMonth(value);
                setUploadError('');
              }}
            />
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="oss-file">File Excel (.xlsx)</Label>
              <Input
                id="oss-file"
                name="file"
                type="file"
                accept=".xlsx"
                required
                className="h-9 bg-background file:mr-2"
                onChange={() => setUploadError('')}
              />
            </div>
            <Button type="submit" size="lg" className="w-full md:w-auto">
              <Upload aria-hidden="true" />{' '}
              {pending === 'import' ? 'Mengunggah…' : 'Upload Excel'}
            </Button>
          </fieldset>
          {uploadError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {uploadError}
            </p>
          )}
        </form>
      </section>

      <OssTable
        rows={rows}
        loading={loading}
        error={loadError}
        editingDisabled={pending !== null || loading || Boolean(loadError)}
        onRetry={refreshRows}
        onEdit={(row) => {
          const issuedDate = parseISO(toInputDate(row.tanggalTerbit));
          setDate(isValid(issuedDate) ? issuedDate : undefined);
          setCalendarOpen(false);
          setEditError('');
          setRowToEdit(row);
        }}
      />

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
