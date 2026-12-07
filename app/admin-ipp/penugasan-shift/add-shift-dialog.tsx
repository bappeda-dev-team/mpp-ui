'use client';

import { useState, useTransition, type SubmitEvent } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/admin/ui/button';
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
import { createShiftAction } from './actions';

export default function AddShiftDialog({
  dayId,
  dayName,
}: {
  dayId: string;
  dayName: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, startSaving] = useTransition();

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = new FormData(event.currentTarget);
    setError('');
    startSaving(async () => {
      try {
        const result = await createShiftAction({
          shiftDayId: dayId,
          nama: form.get('nama'),
          jamMulai: form.get('jam-mulai'),
          jamSelesai: form.get('jam-selesai'),
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        setOpen(false);
        toast.success('Shift berhasil ditambahkan.');
      } catch {
        setError('Gagal menambah shift. Silakan coba lagi.');
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSaving) return;
        if (nextOpen) setError('');
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger render={<Button size="lg" />}>
        <Plus aria-hidden="true" /> Tambah Shift
      </DialogTrigger>
      <DialogContent showCloseButton={!isSaving}>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Tambah Shift</DialogTitle>
            <DialogDescription>
              Isi nama dan jam kerja shift untuk hari {dayName}.
            </DialogDescription>
          </DialogHeader>
          <fieldset disabled={isSaving} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-shift-name">Nama shift</Label>
              <Input id="new-shift-name" name="nama" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="new-shift-start">Jam mulai</Label>
                <Input
                  id="new-shift-start"
                  name="jam-mulai"
                  type="time"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-shift-end">Jam selesai</Label>
                <Input
                  id="new-shift-end"
                  name="jam-selesai"
                  type="time"
                  required
                />
              </div>
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Menyimpan…' : 'Simpan Shift'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
