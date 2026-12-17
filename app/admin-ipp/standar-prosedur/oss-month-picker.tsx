'use client';

import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { id as locale } from 'date-fns/locale';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import { Label } from '@/components/admin/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/admin/ui/popover';
import { getLocalTimeZone } from '@/lib/date';

const months = Array.from({ length: 12 }, (_, index) => {
  const month = new Date(2000, index, 1);
  return {
    value: format(month, 'MM'),
    label: format(month, 'MMMM', { locale }),
  };
});

export default function OssMonthPicker({
  id = 'oss-month',
  label = 'Bulan impor',
  value,
  disabled,
  onChange,
}: {
  id?: string;
  label?: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() =>
    Number(getLocalTimeZone().slice(0, 4)),
  );

  return (
    <div className="space-y-1.5">
      <Label id={`${id}-label`} htmlFor={id}>
        {label}
      </Label>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen)
            setYear(Number((value || getLocalTimeZone()).slice(0, 4)));
          setOpen(nextOpen);
        }}
      >
        <PopoverTrigger
          id={id}
          aria-labelledby={`${id}-label ${id}-value`}
          disabled={disabled}
          render={
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full justify-start"
            />
          }
        >
          <CalendarDays aria-hidden="true" className="text-muted-foreground" />
          <span id={`${id}-value`}>
            {value
              ? format(parseISO(value), 'MMMM yyyy', { locale })
              : 'Pilih bulan'}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="ml-auto text-muted-foreground"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-labelledby={`${id}-label`}
          className="max-w-[calc(100vw-2rem)]"
        >
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tahun sebelumnya"
              disabled={year <= 1}
              onClick={() => setYear((current) => current - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <output aria-label="Tahun" className="font-semibold tabular-nums">
              {year}
            </output>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tahun berikutnya"
              disabled={year >= 9999}
              onClick={() => setYear((current) => current + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {months.map((month) => {
              const period = `${String(year).padStart(4, '0')}-${month.value}`;
              return (
                <Button
                  key={month.value}
                  type="button"
                  variant={value === period ? 'default' : 'ghost'}
                  size="sm"
                  className="h-9 px-1"
                  aria-pressed={value === period}
                  onClick={() => {
                    onChange(period);
                    setOpen(false);
                  }}
                >
                  {month.label}
                </Button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
