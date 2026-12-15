'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SubmitEvent,
} from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Keyboard,
  Printer,
  ScanLine,
} from 'lucide-react';
import { Button } from '@/components/admin/ui/button';
import { Input } from '@/components/admin/ui/input';
import { Label } from '@/components/admin/ui/label';
import { loginPath } from '@/lib/auth-redirect';
import CheckInCamera from './check-in-camera';

type QueueTicket = { id: string; nomorAntrean: string };

type CheckInResult =
  | { success: true; data: QueueTicket[] }
  | { success: false; message: string };

export default function CheckInScreen() {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [needsStaffLogin, setNeedsStaffLogin] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Extract<
    CheckInResult,
    { success: true }
  > | null>(null);
  const [printRequest, setPrintRequest] = useState<{
    id: string;
    key: number;
  } | null>(null);
  const [printing, setPrinting] = useState(false);
  const [printError, setPrintError] = useState('');
  const printSequence = useRef(0);
  const inFlight = useRef(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (result) resultHeading.current?.focus();
  }, [result]);

  const printTicket = useCallback((id: string) => {
    setPrintError('');
    setPrinting(true);
    setPrintRequest({ id, key: ++printSequence.current });
  }, []);

  function handlePrintLoad(frame: HTMLIFrameElement) {
    try {
      const ticketDocument = frame.contentDocument;
      const ticketWindow = frame.contentWindow;
      if (!ticketWindow || ticketDocument?.contentType !== 'text/html') {
        throw new Error('HTML tiket tidak tersedia.');
      }
      ticketWindow.focus();
      ticketWindow.print();
    } catch {
      setPrintError(
        'Tiket belum dapat dicetak. Pilih Cetak tiket untuk mencoba lagi.',
      );
    } finally {
      setPrinting(false);
    }
  }

  const submitCode = useCallback(
    async (value: string) => {
      if (inFlight.current) return;
      setCameraOpen(false);
      const trimmed = value.trim();
      if (!trimmed || trimmed.length > 4096) {
        setError('Masukkan kode booking yang valid.');
        return;
      }

      inFlight.current = true;
      setPending(true);
      setError('');
      setNeedsStaffLogin(false);

      try {
        const response = await fetch('/api/kiosk/check-in', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: trimmed }),
        });
        const outcome = (await response
          .json()
          .catch(() => null)) as CheckInResult | null;
        if (!response.ok || !outcome?.success) {
          setNeedsStaffLogin(response.status === 401);
          setError(
            outcome?.success === false
              ? outcome.message
              : 'Check-in gagal. Silakan coba lagi.',
          );
          return;
        }

        setCode('');
        setResult(outcome);
        const firstTicket = outcome.data[0];
        if (firstTicket) printTicket(firstTicket.id);
      } catch {
        setError('Koneksi terputus. Coba lagi atau hubungi petugas.');
      } finally {
        inFlight.current = false;
        setPending(false);
      }
    },
    [printTicket],
  );

  function submitManual(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitCode(code);
  }

  if (result) {
    return (
      <section className="mx-auto max-w-xl space-y-6 rounded-2xl border bg-card p-6 text-center sm:p-9">
        <div className="space-y-2">
          <CheckCircle2
            aria-hidden="true"
            className="mx-auto size-9 text-primary"
          />
          <h2
            ref={resultHeading}
            tabIndex={-1}
            className="text-2xl font-semibold outline-none"
          >
            Check-in berhasil
          </h2>
          <p className="text-sm text-muted-foreground">
            Tunggu panggilan di area pelayanan.
          </p>
        </div>

        <ul aria-label="Tiket antrean" className="space-y-3">
          {result.data.map((ticket) => (
            <li
              key={ticket.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/30 bg-accent/30 px-4 py-4 text-left"
            >
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Nomor antrean</p>
                <p className="wrap-anywhere font-mono text-3xl font-bold text-primary">
                  {ticket.nomorAntrean}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={printing}
                aria-label={`Cetak tiket ${ticket.nomorAntrean}`}
                onClick={() => printTicket(ticket.id)}
              >
                <Printer aria-hidden="true" /> Cetak tiket
              </Button>
            </li>
          ))}
        </ul>

        {printing && (
          <output className="block text-sm text-muted-foreground">
            Memuat tiket cetak…
          </output>
        )}
        {printError && (
          <p role="alert" className="text-sm text-destructive">
            {printError}
          </p>
        )}
        {printRequest && (
          <iframe
            key={printRequest.key}
            src={`/api/kiosk/antrean/${encodeURIComponent(printRequest.id)}/cetak`}
            title="Dokumen cetak tiket antrean"
            sandbox="allow-same-origin allow-modals"
            tabIndex={-1}
            className="pointer-events-none fixed top-0 -left-[1000px] h-[640px] w-[480px] border-0"
            onLoad={(event) => handlePrintLoad(event.currentTarget)}
          />
        )}

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 px-5"
          disabled={printing}
          onClick={() => {
            setResult(null);
            setPrintRequest(null);
            setPrintError('');
          }}
        >
          Selesai
        </Button>
      </section>
    );
  }

  return (
    <div className="space-y-4 print:hidden">
      <div className="grid gap-4 md:grid-cols-2 sm:gap-5">
        <section
          className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-5 sm:p-6"
          aria-labelledby="scan-heading"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <ScanLine aria-hidden="true" className="size-5" />
            </span>
            <div className="space-y-1">
              <h2
                id="scan-heading"
                className="text-lg font-semibold sm:text-xl"
              >
                Pindai barcode atau QR
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Arahkan kode pada bukti reservasi ke kamera.
              </p>
            </div>
          </div>
          {cameraOpen ? (
            <CheckInCamera onCode={submitCode} />
          ) : (
            <div
              className="grid aspect-video place-items-center rounded-xl border border-dashed border-primary/30 bg-accent/30"
              aria-hidden="true"
            >
              <ScanLine
                className="size-16 text-primary/65"
                strokeWidth={1.25}
              />
            </div>
          )}
          <Button
            type="button"
            size="lg"
            variant={cameraOpen ? 'outline' : 'default'}
            className="h-12 w-full"
            disabled={pending}
            onClick={() => {
              setError('');
              setCameraOpen(!cameraOpen);
            }}
          >
            {cameraOpen ? 'Matikan kamera' : 'Aktifkan kamera'}
          </Button>
        </section>

        <section
          className="flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 sm:p-6"
          aria-labelledby="manual-heading"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <Keyboard aria-hidden="true" className="size-5" />
            </span>
            <div className="space-y-1">
              <h2
                id="manual-heading"
                className="text-lg font-semibold sm:text-xl"
              >
                Masukkan kode manual
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ketik kode booking dari bukti reservasi.
              </p>
            </div>
          </div>
          <form
            onSubmit={submitManual}
            className="flex flex-1 flex-col gap-4"
            aria-busy={pending}
          >
            <div className="space-y-2">
              <Label htmlFor="booking-code">Kode booking</Label>
              <Input
                id="booking-code"
                name="code"
                value={code}
                required
                disabled={pending}
                maxLength={4096}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Contoh AB12CD34"
                className="h-14 bg-background px-4 font-mono text-base md:text-base"
                onChange={(event) => setCode(event.target.value)}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="mt-auto h-12 w-full"
              disabled={pending}
            >
              {pending ? 'Memeriksa kode…' : 'Check-in'}{' '}
              <ArrowRight aria-hidden="true" />
            </Button>
          </form>
        </section>
      </div>
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-card px-4 py-3">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          {needsStaffLogin && (
            <Link
              href={loginPath('/kiosk/check-in')}
              className="text-sm font-semibold text-primary underline underline-offset-4"
            >
              Masuk sebagai petugas
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
