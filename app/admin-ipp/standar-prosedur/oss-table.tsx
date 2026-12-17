'use client';

import { useMemo } from 'react';
import {
  DataGrid,
  FilterPanelTrigger,
  QuickFilter,
  QuickFilterControl,
  QuickFilterClear,
  Toolbar,
  ToolbarButton,
  type GridColDef,
} from '@mui/x-data-grid';
import { idID } from '@mui/x-data-grid/locales';
import {
  CalendarDays,
  CircleAlert,
  ListFilter,
  LoaderCircle,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import { Button } from '@/components/admin/ui/button';

export type OssRow = {
  id: string;
  tanggalTerbit: string;
  cells: Record<string, string>;
};

export function getSlaStatus(row: OssRow) {
  const sla = row.cells['SLA sesuai SOP']?.trim() ?? '';
  if (/^tidak\s+sesuai\s+sop\b/i.test(sla)) return 'noncompliant';
  if (/^sesuai\s+sop\b/i.test(sla)) return 'compliant';
  return null;
}

const columns = [
  'Id Permohonan Izin',
  'Nama Perusahaan',
  'NIB',
  'Tanggal Terbit OSS',
  'Status Penanaman Modal',
  'Resiko Usaha',
  'KBLI',
  'Tanggal Izin',
  'Uraian Jenis Perizinan',
  'Nama Dokumen',
  'Status Perizinan',
  'Kewenangan',
  'KL Sektor Terkait',
  'Jangka Waktu',
  'Tanggal Permohonan',
  'Tanggal Terbit',
  'SLA sesuai SOP',
] as const;

const columnWidths: Partial<Record<(typeof columns)[number], number>> = {
  'Id Permohonan Izin': 224,
  'Nama Perusahaan': 228,
  NIB: 150,
  'Resiko Usaha': 124,
  KBLI: 96,
  'Jangka Waktu': 126,
  'Nama Dokumen': 228,
  Kewenangan: 248,
  'KL Sektor Terkait': 212,
  'SLA sesuai SOP': 216,
};

const getRowHeight = () => 'auto' as const;

function OssGridToolbar() {
  return (
    <Toolbar className="flex-wrap gap-2">
      <QuickFilter expanded className="relative min-w-0 flex-1 sm:max-w-80">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <QuickFilterControl
          size="small"
          className="w-full"
          slotProps={{ htmlInput: { 'aria-label': 'Cari data OSS' } }}
          placeholder="Cari data OSS…"
        />
        <QuickFilterClear
          className="absolute! top-1/2 right-1 -translate-y-1/2"
          aria-label="Hapus pencarian"
        >
          <X size={16} aria-hidden="true" />
        </QuickFilterClear>
      </QuickFilter>
      <FilterPanelTrigger
        render={
          <ToolbarButton
            aria-label="Filter kolom"
            className="gap-2 rounded-lg! border! border-border! px-3! text-sm! text-foreground!"
          />
        }
      >
        <ListFilter size={16} aria-hidden="true" />
        <span className="hidden sm:inline">Filter kolom</span>
      </FilterPanelTrigger>
    </Toolbar>
  );
}

export default function OssTable({
  rows,
  monthLabel,
  loading,
  error,
  editingDisabled,
  onRetry,
  onEdit,
}: {
  rows: OssRow[];
  monthLabel: string;
  loading: boolean;
  error: string;
  editingDisabled: boolean;
  onRetry: () => void;
  onEdit: (row: OssRow) => void;
}) {
  const gridRows = useMemo(
    () => rows.map((row, index) => ({ ...row, number: index + 1 })),
    [rows],
  );
  const gridColumns = useMemo<GridColDef<(typeof gridRows)[number]>[]>(
    () => [
      {
        field: 'number',
        headerName: 'No',
        width: 60,
        align: 'center',
        headerAlign: 'center',
      },
      ...columns.map(
        (field): GridColDef<(typeof gridRows)[number]> => ({
          field,
          headerName: field,
          width: columnWidths[field] ?? 164,
          valueGetter: (_, row) =>
            field === 'Tanggal Terbit'
              ? row.tanggalTerbit
              : (row.cells[field] ?? ''),
          valueFormatter: (value) => value || '–',
          ...(field === 'Tanggal Terbit' && {
            renderCell: ({ row, formattedValue, hasFocus }) => (
              <div className="flex items-center justify-between gap-2">
                <span>{formattedValue}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  className="shrink-0"
                  aria-label={`Edit Tanggal Terbit baris ${row.number}`}
                  tabIndex={hasFocus ? 0 : -1}
                  disabled={editingDisabled}
                  onClick={() => onEdit(row)}
                >
                  <Pencil aria-hidden="true" />
                </Button>
              </div>
            ),
          }),
        }),
      ),
    ],
    [editingDisabled, onEdit],
  );

  if (error || rows.length === 0) {
    return (
      <div className="flex min-h-52 flex-col items-center justify-center gap-3 border-t bg-muted/20 px-5 py-8 text-center">
        {error ? (
          <>
            <div role="alert" className="space-y-2">
              <CircleAlert
                className="mx-auto size-6 text-destructive"
                aria-hidden="true"
              />
              <p className="font-semibold">Data OSS gagal dimuat</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              Coba lagi
            </Button>
          </>
        ) : loading ? (
          <output className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Memuat data OSS…
          </output>
        ) : (
          <output className="block space-y-2">
            <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CalendarDays className="size-5" aria-hidden="true" />
            </span>
            <span className="block font-semibold">
              Belum ada data OSS untuk {monthLabel}
            </span>
            <span className="block text-sm text-muted-foreground">
              Pilih bulan lain atau impor data untuk periode ini.
            </span>
          </output>
        )}
      </div>
    );
  }

  return (
    <div
      className="min-h-64 min-w-0 overflow-hidden rounded-b-xl border-t"
      style={{
        height: `min(65vh, ${Math.max(280, 154 + Math.min(rows.length, 10) * 52)}px)`,
      }}
    >
      <DataGrid
        aria-label="Daftar perizinan OSS"
        rows={gridRows}
        columns={gridColumns}
        getRowClassName={({ row }) => {
          const status = getSlaStatus(row);
          return status ? `oss-row-${status}` : '';
        }}
        loading={loading}
        showToolbar
        slots={{ toolbar: OssGridToolbar }}
        disableRowSelectionOnClick
        columnHeaderHeight={52}
        rowHeight={52}
        getRowHeight={getRowHeight}
        initialState={{
          pagination: { paginationModel: { pageSize: 10, page: 0 } },
        }}
        pageSizeOptions={[10, 25, 50, 100]}
        localeText={{
          ...idID.components.MuiDataGrid.defaultProps.localeText,
          noResultsOverlayLabel: 'Tidak ada data yang cocok dengan filter.',
        }}
        sx={{
          border: 0,
          borderRadius: 0,
          fontFamily: 'inherit',
          color: 'var(--foreground)',
          backgroundColor: 'var(--card)',
          '--DataGrid-rowBorderColor': 'var(--border)',
          '& .MuiDataGrid-toolbar': {
            justifyContent: 'space-between',
            padding: '0.75rem 1rem',
            borderBottom: '1px solid var(--border)',
          },
          '& .MuiDataGrid-toolbar .MuiInputBase-root': {
            borderRadius: '0.5rem',
            fontFamily: 'inherit',
            fontSize: '0.875rem',
            color: 'var(--foreground)',
          },
          '& .MuiDataGrid-toolbar input': { paddingInline: '2.25rem' },
          '& .MuiDataGrid-columnHeaders': {
            '--DataGrid-containerBackground': 'var(--muted)',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            whiteSpace: 'normal',
            fontWeight: 650,
            fontSize: '0.8125rem',
            lineHeight: 1.25,
          },
          '& .MuiDataGrid-cell': {
            minHeight: 52,
            paddingBlock: '0.625rem',
            alignContent: 'center',
            whiteSpace: 'normal',
            overflowWrap: 'anywhere',
            lineHeight: 1.45,
          },
          '& .MuiDataGrid-row:nth-of-type(even)': {
            backgroundColor:
              'color-mix(in oklab, var(--muted) 45%, transparent)',
          },
          '& .MuiDataGrid-row.oss-row-compliant': {
            '--oss-row-tone': 'var(--primary)',
          },
          '& .MuiDataGrid-row.oss-row-noncompliant': {
            '--oss-row-tone': 'var(--destructive)',
          },
          '& .MuiDataGrid-row:is(.oss-row-compliant, .oss-row-noncompliant)': {
            backgroundColor:
              'color-mix(in oklab, var(--oss-row-tone) 12%, var(--card))',
            '&:hover': {
              backgroundColor:
                'color-mix(in oklab, var(--oss-row-tone) 18%, var(--card))',
            },
          },
          '& .MuiTablePagination-root': {
            color: 'var(--foreground)',
            overflow: 'auto',
          },
          '& .MuiTablePagination-toolbar': {
            paddingInlineStart: '0.5rem',
          },
        }}
      />
    </div>
  );
}
