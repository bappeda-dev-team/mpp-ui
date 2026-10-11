'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { SelectionActionPanel } from '@/components/admin/selection-controls';

export default function CrudSelectionActions({
  selectedCount,
  itemLabel,
  onClear,
  onEdit,
  onDelete,
}: {
  selectedCount: number;
  itemLabel: string;
  onClear: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const canEdit = selectedCount === 1;

  return (
    <SelectionActionPanel
      selectedCount={selectedCount}
      itemLabel={itemLabel}
      onClear={onClear}
    >
      <button
        type="button"
        onClick={onEdit}
        disabled={!canEdit}
        title={
          canEdit
            ? `Ubah ${itemLabel} dipilih`
            : `Pilih tepat satu ${itemLabel}`
        }
        className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-primary bg-white px-3 text-xs font-semibold text-primary disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground disabled:opacity-60"
      >
        <Pencil size={13} aria-hidden="true" /> Ubah
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="interactive inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
      >
        <Trash2 size={13} aria-hidden="true" /> Hapus
      </button>
    </SelectionActionPanel>
  );
}
