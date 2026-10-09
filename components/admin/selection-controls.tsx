'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { ListChecks } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function SelectionCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  label,
  onChange,
}: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
}) {
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={checkboxRef}
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      aria-label={label}
      className="size-4 cursor-pointer rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
    />
  );
}

export function SelectionActionPanel({
  selectedCount,
  itemLabel = 'data',
  onClear,
  children,
}: {
  selectedCount: number;
  itemLabel?: string;
  onClear: () => void;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {selectedCount > 0 && (
        <motion.div
          key="selection-action-panel"
          initial={{ height: 0, opacity: 0, y: -10 }}
          animate={{ height: 'auto', opacity: 1, y: 0 }}
          exit={{
            height: 0,
            opacity: 0,
            y: -10,
            pointerEvents: 'none',
          }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-table-nav-border bg-[#edf5f2] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              {children}
              <span
                className="ml-1 inline-flex items-center gap-1.5 border-l border-table-nav-border pl-3 text-xs text-muted-foreground"
                aria-live="polite"
              >
                <ListChecks
                  size={15}
                  className="text-primary"
                  aria-hidden="true"
                />
                <strong className="font-semibold text-foreground">
                  {selectedCount}
                </strong>{' '}
                {itemLabel} dipilih
              </span>
            </div>

            <button
              type="button"
              onClick={onClear}
              className="interactive h-8 rounded-full border border-table-nav-border bg-white/75 px-4 text-xs font-semibold text-muted-foreground hover:bg-white hover:text-foreground"
            >
              Batalkan pilihan
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
