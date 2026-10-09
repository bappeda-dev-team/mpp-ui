import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { TableHead, TableCell, TableRow } from '@/components/admin/ui/table';

type ThProps = ComponentProps<typeof TableHead>;

export function Th({ className, ...props }: ThProps) {
  return (
    <TableHead
      scope="col"
      className={cn(
        'border-table-nav-border! border-b border-r bg-transparent text-[12px] font-semibold text-white last:border-r-0',
        className,
      )}
      {...props}
    />
  );
}

export function ThNum({ className, ...props }: ThProps) {
  return <Th className={cn('text-center', className)} {...props} />;
}

export function ThSelect({ className, ...props }: ThProps) {
  return (
    <Th
      className={cn('w-14 min-w-14 max-w-14 px-0 text-center', className)}
      {...props}
    />
  );
}

export function ThNumber({ className, ...props }: ThProps) {
  return (
    <Th
      className={cn('w-16 min-w-16 max-w-16 text-center', className)}
      {...props}
    />
  );
}

type TdProps = ComponentProps<typeof TableCell> & { mono?: boolean };

export function Td({ mono, className, ...props }: TdProps) {
  return (
    <TableCell
      className={cn(
        'border-table-nav-border! border-b border-r text-sm text-foreground last:border-r-0',
        mono && 'font-mono tabular-nums',
        className,
      )}
      {...props}
    />
  );
}

export function TdSelect({ className, ...props }: TdProps) {
  return (
    <Td
      className={cn('w-14 min-w-14 max-w-14 px-0 text-center', className)}
      {...props}
    />
  );
}

export function TdNumber({ className, ...props }: TdProps) {
  return (
    <Td
      mono
      className={cn('w-16 min-w-16 max-w-16 text-center', className)}
      {...props}
    />
  );
}

export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-table-badge-border bg-table-badge-bg px-2 py-0.5 text-[11.5px] font-semibold whitespace-nowrap text-table-badge-text',
        className,
      )}
      {...props}
    />
  );
}

const LEVEL_RISIKO_STYLE: Record<string, string> = {
  Rendah: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Sedang: 'border-yellow-200 bg-yellow-50 text-yellow-700',
  Tinggi: 'border-red-200 bg-red-50 text-red-700',
  'Sangat Tinggi': 'border-table-nav-border bg-table-nav-bg text-white',
};

export function LevelRisikoPill({ level }: { level: string }) {
  return (
    <span
      className={cn(
        'risiko-level-pill inline-flex items-center rounded-full border px-2.5 py-1 text-[12.5px] font-bold whitespace-nowrap',
        LEVEL_RISIKO_STYLE[level] ??
          'border-border bg-muted text-muted-foreground',
      )}
    >
      {level}
    </span>
  );
}

const SKALA_COLORS = [
  'bg-border',
  'bg-emerald-500',
  'bg-lime-500',
  'bg-yellow-500',
  'bg-orange-500',
  'bg-red-500',
];

export function SkalaBar({ value }: { value: number }) {
  const scale = Number.isFinite(value)
    ? Math.min(5, Math.max(0, Math.round(value)))
    : 0;
  return (
    <div className="risiko-skala-bar flex items-center gap-1.5">
      <span className="sr-only">Skala {scale} dari 5</span>
      <div className="risiko-skala-blocks flex gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={cn(
              'size-2.5 rounded-xs',
              i <= scale ? SKALA_COLORS[scale] : 'bg-border',
            )}
          />
        ))}
      </div>
      <span
        className="risiko-skala-value text-xs font-semibold text-muted-foreground"
        aria-hidden="true"
      >
        {scale}
      </span>
    </div>
  );
}

export function EmptyState({ colSpan = 20 }: { colSpan?: number }) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className="py-16 text-center text-sm text-muted-foreground"
      >
        Tidak ada data untuk ditampilkan
      </TableCell>
    </TableRow>
  );
}
