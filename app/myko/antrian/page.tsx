'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  LogIn,
  LogOut,
  Ticket,
  UserRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/admin/ui/button';
import { leaveMykoAccount, useAccount } from '@/app/myko/_lib/auth-session';
import { usePengunjung } from '@/hooks/use-pengunjung';
import type { ApiResponse } from '@/types/api-response.type';

import { DATA_JENIS_LAYANAN } from './comp/data';
import type {
  AntrianResult,
  DataAntrian,
  DataDiri,
  PilihanLayanan,
  Step,
  UserAccount,
} from './comp/types';
import type { CreatePengunjungInput, JenisKelamin } from './comp/types/index';
import { IppFindall } from './comp/types/ipp';
import { LayananFindall } from './comp/types/layanan';
import { JenisLayananFindall } from './comp/types/jenis-layanan';
import { formatDateTime, generateNomorAntrian, pilihanKey } from './comp/utils';
import StepPilihOpd from './comp/StepPilihOpd';
import StepPilihJenis from './comp/StepPilihJenis';
import StepPilihLayanan from './comp/StepPilihLayanan';
import StepFormData from './comp/StepFormData';
import StepRekap from './comp/StepRekap';
import StepHasil from './comp/StepHasil';
import StepRating from './comp/StepRating';
import ConfirmAntrianDialog from './comp/ConfirmAntrianDialog';
import type { Pengajuan, PengajuanResponse } from './comp/types/pengajuan';

const emptyForm: DataDiri = {
  nik: '',
  nama: '',
  alamat: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  email: '',
  nomor_telepon: '',
  jenis_kelamin: '',
};

function formDataFromAccount(account: UserAccount): DataDiri {
  return {
    nama: account.nama,
    alamat: account.alamat,
    email: account.email,
    nik: account.nik ?? '',
    jenis_kelamin: account.jenisKelamin,
    tempat_lahir: account.tempatLahir,
    tanggal_lahir: account.tanggalLahir,
    nomor_telepon: account.noTelp,
  };
}

function pengunjungPayload(
  data: DataAntrian,
  visitCode: string,
): CreatePengunjungInput {
  return {
    visitCode,
    nik: data.nik,
    nama: data.nama,
    alamat: data.alamat,
    tempatLahir: data.tempat_lahir,
    tanggalLahir: data.tanggal_lahir,
    tanggalKehadiran: data.tanggalKehadiran,
    email: data.email,
    noTelp: data.nomor_telepon,
    jenisKelamin: data.jenis_kelamin as JenisKelamin,
  };
}

const ticketDetailPath = '/api/myko/pendaftaran/detail';

function ticketFromDetail(detail: PengajuanResponse): AntrianResult[] {
  const formData = {
    ...emptyForm,
    ...detail.pemohon,
    tanggalKehadiran: detail.tanggalKunjungan,
  };
  const createdAt = new Date(detail.createdAt);
  const timestamp = Number.isNaN(createdAt.getTime())
    ? { tanggal: '–', waktu: '' }
    : formatDateTime(createdAt);

  return detail.layanan.map((layanan) => ({
    visitCode: detail.manualCode,
    nomorAntrian: detail.nomorAntrean,
    kodeAntrian: detail.manualCode,
    opd: {
      id: layanan.kodeIpp,
      ipp: layanan.ipp || layanan.singkatan || '–',
      singkatan: layanan.singkatan,
      kodeIpp: layanan.kodeIpp,
      kodeGerai: layanan.kodeGerai,
      logoImg: layanan.logoImg,
    },
    jenisLayanan: {
      id: layanan.jenisLayananId ?? '',
      jenisLayanan: layanan.jenisLayanan ?? '–',
      namaIpp: layanan.ipp,
      kodeGerai: layanan.kodeGerai,
      status: layanan.statusJenis,
      jadwal: layanan.jadwal ?? [],
      kuota: 0,
      kuotaTerpakai: 0,
      sisaKuota: 0,
    },
    layanan,
    ...timestamp,
    formData,
  }));
}

export default function AntrianPage() {
  const router = useRouter();
  const account = useAccount();
  const pengunjung = usePengunjung();
  const [step, setStep] = useState<Step>(1);
  const [selectedOPD, setSelectedOPD] = useState<IppFindall | null>(null);
  const [selectedJenis, setSelectedJenis] =
    useState<JenisLayananFindall | null>(null);
  const [selectedLayanan, setSelectedLayanan] = useState<LayananFindall | null>(
    null,
  );
  const [pilihan, setPilihan] = useState<PilihanLayanan[]>([]);
  const [formData, setFormData] = useState<DataDiri>(emptyForm);
  const [tanggalKehadiran, setTanggalKehadiran] = useState('');
  const [results, setResults] = useState<AntrianResult[]>([]);
  const [visitCode, setVisitCode] = useState<string>('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [saran, setSaran] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [queueCounter, setQueueCounter] = useState<number>(1);

  const [LoadingPengajuan, setLoadingPengajuan] = useState<boolean>(false);

  const [ticketLoad, setTicketLoad] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [ticketError, setTicketError] = useState('');
  const [ticketAttempt, setTicketAttempt] = useState(0);
  const [restoredTicket, setRestoredTicket] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function restoreTicket() {
      try {
        const response = await fetch(ticketDetailPath, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (response.status === 204) {
          if (!controller.signal.aborted) setTicketLoad('ready');
          return;
        }

        const responseBody = (await response
          .json()
          .catch(() => null)) as ApiResponse<PengajuanResponse> | null;
        if (controller.signal.aborted) return;
        const detail = responseBody?.data;
        if (!response.ok || !responseBody?.success || !detail) {
          throw new Error(
            responseBody?.message || 'Tiket kunjungan gagal dimuat.',
          );
        }
        if (
          !detail.manualCode ||
          !detail.tanggalKunjungan ||
          !Array.isArray(detail.layanan) ||
          detail.layanan.length === 0
        ) {
          throw new Error('Detail tiket dari server belum lengkap.');
        }

        setResults(ticketFromDetail(detail));
        setVisitCode(detail.manualCode);
        setQrCodeDataUrl(detail.barcodeToken ?? '');
        setRestoredTicket(true);
        setStep(6);
        setTicketLoad('ready');
      } catch (error) {
        if (controller.signal.aborted) return;
        setTicketError(
          error instanceof Error
            ? error.message
            : 'Tiket kunjungan gagal dimuat.',
        );
        setTicketLoad('error');
      }
    }

    void restoreTicket();
    return () => controller.abort();
  }, [ticketAttempt]);

  async function clearSavedTicket() {
    try {
      const response = await fetch(ticketDetailPath, { method: 'DELETE' });
      if (response.ok) return true;
    } catch {
      // Keep the current ticket available when its saved session cannot be cleared.
    }
    toast.error('Tiket tersimpan belum dapat ditutup. Silakan coba lagi.');
    return false;
  }

  const jenisList = useMemo(() => {
    if (!selectedOPD) return [];
    return DATA_JENIS_LAYANAN.filter((j) => j.opdId === selectedOPD.id);
  }, [selectedOPD]);

  const canNext = useMemo(() => {
    if (step === 1) return !!selectedOPD;
    if (step === 2) return !!selectedJenis && tanggalKehadiran !== '';
    if (step === 3) return !!selectedLayanan;
    if (step === 4) {
      if (account) return true;
      return (
        /^\d{16,}$/.test(formData.nik.trim()) &&
        formData.nama.trim() !== '' &&
        formData.alamat.trim() !== '' &&
        formData.tempat_lahir.trim() !== '' &&
        formData.tanggal_lahir !== '' &&
        formData.email.trim() !== '' &&
        formData.nomor_telepon.trim() !== '' &&
        (formData.jenis_kelamin === 'L' || formData.jenis_kelamin === 'P')
      );
    }
    if (step === 5) return pilihan.length > 0;
    return false;
  }, [
    step,
    selectedOPD,
    selectedJenis,
    selectedLayanan,
    formData,
    tanggalKehadiran,
    pilihan,
    account,
  ]);

  const effectiveFormData = useMemo<DataAntrian>(
    () => ({
      ...(account ? formDataFromAccount(account) : formData),
      tanggalKehadiran,
    }),
    [account, formData, tanggalKehadiran],
  );

  const stepTitles = [
    'Pilih Instansi Pelayanan Publik',
    'Pilih Jenis Layanan',
    'Pilih Layanan',
    'Isi Data Pemohon',
    'Rekapitulasi Kunjungan',
    'Tiket Kunjungan Anda',
    'Rating & Saran',
  ];

  const stepDescriptions = [
    'Pilih instansi yang akan Anda kunjungi.',
    'Tentukan tanggal kunjungan, lalu pilih jenis layanan.',
    'Buka standar pelayanan untuk melihat persyaratan sebelum memilih.',
    'Lengkapi data pemohon untuk pendaftaran antrean.',
    'Periksa data dan layanan yang dipilih sebelum mengirim pengajuan.',
    'Simpan atau cetak tiket untuk dibawa saat berkunjung.',
    'Bagikan penilaian dan saran Anda.',
  ];

  function goToStep(nextStep: Step) {
    setStep(nextStep);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      document
        .getElementById('queue-step-heading')
        ?.focus({ preventScroll: true });
    });
  }

  function resetPilihanSaatIni() {
    setSelectedOPD(null);
    setSelectedJenis(null);
    setSelectedLayanan(null);
  }

  function handleBack() {
    if (step === 1) return;
    if (step === 2) {
      setSelectedJenis(null);
      goToStep(1);
      return;
    }
    if (step === 3) {
      setSelectedLayanan(null);
      goToStep(2);
      return;
    }
    if (step === 4) {
      goToStep(3);
      return;
    }
    if (step === 5) {
      goToStep(4);
      return;
    }
    if (step === 6) {
      goToStep(5);
      return;
    }
    if (step === 7) {
      goToStep(6);
      return;
    }
  }

  function tambahPilihanSaatIni() {
    if (!selectedOPD || !selectedJenis || !selectedLayanan) return;

    const item: PilihanLayanan = {
      id: pilihanKey(selectedLayanan.id),
      opd: selectedOPD,
      jenisLayanan: selectedJenis,
      layanan: selectedLayanan,
    };

    setPilihan((prev) => {
      const existingIndex = prev.findIndex((p) => p.id === item.id);
      if (existingIndex === -1) return [...prev, item];
      return prev.map((p, index) => (index === existingIndex ? item : p));
    });
  }

  function handleNext() {
    if (!canNext) return;

    if (step === 1 && selectedOPD) {
      goToStep(2);
      return;
    }
    if (step === 2 && selectedJenis) {
      goToStep(3);
      return;
    }
    if (step === 3 && selectedLayanan) {
      goToStep(4);
      return;
    }
    if (step === 4) {
      tambahPilihanSaatIni();
      goToStep(5);
      return;
    }
    if (step === 5) {
      setConfirmOpen(true);
      // console.log("PILIHAN OPD : ", selectedOPD);
      // console.log("PILIHAN JENIS : ", selectedJenis);
      // console.log("PILIHAN LAYANAN : ", pilihan);
      // console.log("TANGGAL : ", tanggalKehadiran);
      return;
    }
  }

  const handleConfirmAntrian = async () => {
    if (LoadingPengajuan || pilihan.length === 0) return;

    const payload: Pengajuan = {
      pemohon: {
        nama: effectiveFormData.nama || 'unknown nama',
        alamat: effectiveFormData.alamat || 'unknown alamat',
        email: effectiveFormData.email || 'unknown email',
        nik: effectiveFormData.nik || 'unknown NIK',
        jenis_kelamin: account
          ? account.jenisKelamin === 'laki-laki'
            ? 'L'
            : 'P'
          : effectiveFormData.jenis_kelamin || 'unknown',
        tempat_lahir: effectiveFormData.tempat_lahir || 'unknown tempat lahir',
        tanggal_lahir:
          effectiveFormData.tanggal_lahir || 'unknwon tanggal lahir',
        nomor_telepon: effectiveFormData.nomor_telepon || '',
      },
      tanggal_kunjungan:
        effectiveFormData.tanggalKehadiran || 'unknown tanggal kehadiran',
      layanan_ids: pilihan.map((l) => l.id),
    };
    try {
      setLoadingPengajuan(true);
      const response = await fetch('/api/myko/pendaftaran', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse<PengajuanResponse> | null;
      const data = result?.data;
      if (response.ok && result?.success && data) {
        const now = new Date();
        const { tanggal, waktu } = formatDateTime(now);
        const nextVisitCode = data.manualCode;
        let counter = queueCounter;

        const nextResults = pilihan.map((item) => {
          const nomorAntrian = generateNomorAntrian(counter);
          counter += 1;
          return {
            visitCode: nextVisitCode,
            nomorAntrian,
            kodeAntrian: `${data.manualCode}`,
            opd: item.opd,
            jenisLayanan: item.jenisLayanan,
            layanan: item.layanan,
            tanggal,
            waktu,
            formData: effectiveFormData,
          };
        });

        setQrCodeDataUrl(data.barcodeToken);
        setVisitCode(nextVisitCode);
        setResults(nextResults);
        setQueueCounter(counter);
        goToStep(6);

        void pengunjung
          .post({
            ...pengunjungPayload(effectiveFormData, nextVisitCode),
            step: 6,
          })
          .catch(() => undefined);
      } else {
        toast.error(
          result?.message || 'Gagal mengajukan antrean. Silakan coba lagi.',
        );
      }
    } catch {
      toast.error('Gagal menghubungi layanan antrean. Silakan coba lagi.');
    } finally {
      setLoadingPengajuan(false);
    }
  };

  function handleSelectOPD(opd: IppFindall) {
    setSelectedOPD(opd);
    setSelectedJenis(null);
    setSelectedLayanan(null);
    goToStep(2);
  }

  function handleSelectJenis(jenis: JenisLayananFindall) {
    setSelectedJenis(jenis);
    setSelectedLayanan(null);
  }

  function handleTanggalKehadiranChange(value: string) {
    setTanggalKehadiran(value);
    setSelectedJenis(null);
    setSelectedLayanan(null);
  }

  function handleSelectLayanan(layanan: LayananFindall) {
    setSelectedLayanan(layanan);
    goToStep(4);
  }

  function handleRemovePilihan(id: string) {
    setPilihan((prev) => prev.filter((item) => item.id !== id));
  }

  function handleTambahLayananLain() {
    resetPilihanSaatIni();
    goToStep(1);
  }

  function handleBatalTambahLayanan() {
    resetPilihanSaatIni();
    goToStep(5);
  }

  function handleInputChange(field: keyof DataDiri, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleJenisKelaminChange(value: 'L' | 'P') {
    setFormData((prev) => ({ ...prev, jenis_kelamin: value }));
  }

  function handlePrint() {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  function resetQueue() {
    setSelectedOPD(null);
    setSelectedJenis(null);
    setSelectedLayanan(null);
    setPilihan([]);
    setFormData(emptyForm);
    setTanggalKehadiran('');
    setResults([]);
    setVisitCode('');
    setQrCodeDataUrl('');
    setRating(0);
    setHoveredRating(0);
    setSaran('');
    setRatingSubmitted(false);
    setRestoredTicket(false);
    setStep(1);
  }

  async function handleBuatBaru() {
    if (await clearSavedTicket()) {
      resetQueue();
      setTicketLoad('ready');
    }
  }

  function handleSubmitRating() {
    setRatingSubmitted(true);
    if (!visitCode) return;

    void pengunjung
      .put(visitCode, {
        ...pengunjungPayload(
          results[0]?.formData ?? effectiveFormData,
          visitCode,
        ),
        rating,
        saran,
        step: 7,
      })
      .catch(() => undefined);
  }

  async function handleResetEntry() {
    if (results.length && !(await clearSavedTicket())) return;
    void leaveMykoAccount().then(
      () => router.push('/myko'),
      () => toast.error('Gagal mengakhiri sesi warga. Silakan coba lagi.'),
    );
  }

  const canCancelAdd = step <= 4 && pilihan.length > 0;
  const nextLabel =
    step === 5
      ? pilihan.length > 1
        ? `Dapatkan ${pilihan.length} Nomor Antrian`
        : 'Dapatkan Nomor Antrian'
      : 'Lanjut';

  const showNext = step === 2 || step === 4 || step === 5;
  const showBack = step > 1 && !(restoredTicket && step === 6);

  if (ticketLoad !== 'ready') {
    return (
      <main className="mx-auto mt-8 max-w-lg px-4">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Tiket Kunjungan</h1>
          {ticketLoad === 'loading' ? (
            <output className="flex items-center gap-2 text-sm text-slate-600">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Memeriksa tiket tersimpan…
            </output>
          ) : (
            <>
              <p role="alert" className="text-sm text-slate-700">
                {ticketError}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    setTicketLoad('loading');
                    setTicketAttempt((attempt) => attempt + 1);
                  }}
                >
                  Coba lagi
                </Button>
                <Button variant="outline" onClick={handleBuatBaru}>
                  Mulai antrean baru
                </Button>
              </div>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-950 print:min-h-0 print:bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-7 sm:py-8 lg:px-10 print:max-w-none print:p-0">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#173e35] px-5 py-5 text-white sm:px-7 print:hidden">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/12">
              <Ticket className="size-6" aria-hidden="true" />
            </span>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Pendaftaran antrean
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5">
              <UserRound className="size-4" aria-hidden="true" />
              {account?.nama ?? 'Mode tamu'}
            </span>
            <button
              type="button"
              onClick={handleResetEntry}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 font-medium hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-white"
            >
              {account ? (
                <LogOut className="size-4" aria-hidden="true" />
              ) : (
                <LogIn className="size-4" aria-hidden="true" />
              )}
              {account ? 'Keluar' : 'Masuk / Daftar'}
            </button>
          </div>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-7 print:block">
          <nav
            aria-label="Tahapan antrean"
            className="hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6 lg:block print:hidden"
          >
            <ol className="space-y-1">
              {stepTitles.map((title, index) => {
                const number = index + 1;
                const active = number === step;
                const complete = number < step;
                return (
                  <li
                    key={title}
                    aria-current={active ? 'step' : undefined}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-sm ${active ? 'bg-primary/10 font-semibold text-primary' : 'text-slate-600'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${active ? 'bg-primary text-white' : complete ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}
                    >
                      {complete ? <Check className="size-4" /> : number}
                    </span>
                    {title}
                    {complete && <span className="sr-only">(selesai)</span>}
                  </li>
                );
              })}
            </ol>
          </nav>

          <main className="min-w-0 space-y-5">
            <div className="space-y-3 print:hidden">
              <p className="text-xs font-semibold tracking-wide text-primary lg:hidden">
                Langkah {step} dari {stepTitles.length}
              </p>
              <progress
                aria-label="Progres pendaftaran"
                value={step}
                max={stepTitles.length}
                className="block h-1.5 w-full overflow-hidden rounded-full lg:hidden [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-primary"
              />
              <div>
                <h2
                  id="queue-step-heading"
                  tabIndex={-1}
                  className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl"
                >
                  {step === 4 && account
                    ? 'Konfirmasi data pemohon'
                    : stepTitles[step - 1]}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                  {step === 4 && account
                    ? 'Periksa data dari akun Anda sebelum melanjutkan.'
                    : stepDescriptions[step - 1]}
                </p>
              </div>
            </div>

            {step === 1 && (
              <StepPilihOpd
                selectedOPD={selectedOPD}
                onSelect={handleSelectOPD}
              />
            )}
            {step === 2 && selectedOPD && (
              <StepPilihJenis
                selectedOPD={selectedOPD}
                jenisList={jenisList}
                selectedJenis={selectedJenis}
                tanggalKehadiran={tanggalKehadiran}
                onTanggalKehadiranChange={handleTanggalKehadiranChange}
                onSelect={handleSelectJenis}
              />
            )}
            {step === 3 && selectedOPD && selectedJenis && (
              <StepPilihLayanan
                selectedOPD={selectedOPD}
                selectedJenis={selectedJenis}
                selectedLayanan={selectedLayanan}
                onSelect={handleSelectLayanan}
              />
            )}
            {step === 4 && selectedOPD && selectedJenis && selectedLayanan && (
              <StepFormData
                selectedOPD={selectedOPD}
                selectedJenis={selectedJenis}
                selectedLayanan={selectedLayanan}
                formData={formData}
                account={account}
                onChange={handleInputChange}
                onJenisKelaminChange={handleJenisKelaminChange}
              />
            )}
            {step === 5 && (
              <StepRekap
                pilihan={pilihan}
                formData={effectiveFormData}
                onRemove={handleRemovePilihan}
                onTambahLayanan={handleTambahLayananLain}
              />
            )}
            {step === 6 && results.length > 0 && (
              <StepHasil
                results={results}
                visitCode={visitCode}
                qrCodeDataUrl={qrCodeDataUrl}
                onPrint={handlePrint}
                onLanjutRating={() => goToStep(7)}
              />
            )}
            {step === 7 && (
              <StepRating
                rating={rating}
                hoveredRating={hoveredRating}
                setRating={setRating}
                setHoveredRating={setHoveredRating}
                saran={saran}
                setSaran={setSaran}
                ratingSubmitted={ratingSubmitted}
                onSubmit={handleSubmitRating}
                onBuatBaru={handleBuatBaru}
              />
            )}
            {(showBack || canCancelAdd) && (
              <footer className="sticky bottom-0 z-20 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm sm:px-4 print:hidden">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {showBack && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleBack}
                        disabled={LoadingPengajuan}
                        className="h-11"
                      >
                        <ArrowLeft aria-hidden="true" /> Kembali
                      </Button>
                    )}
                    {canCancelAdd && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={handleBatalTambahLayanan}
                        className="h-11"
                      >
                        <X aria-hidden="true" /> Kembali ke rekap
                      </Button>
                    )}
                  </div>
                  {showNext && (
                    <Button
                      type="button"
                      onClick={handleNext}
                      disabled={!canNext || LoadingPengajuan}
                      className="h-11 grow sm:grow-0"
                    >
                      {LoadingPengajuan ? (
                        <>
                          <Loader2
                            className="animate-spin"
                            aria-hidden="true"
                          />{' '}
                          Mengirim pengajuan…
                        </>
                      ) : (
                        <>
                          {nextLabel}
                          <ArrowRight aria-hidden="true" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </footer>
            )}
          </main>
        </div>

        <ConfirmAntrianDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          pilihan={pilihan}
          formData={effectiveFormData}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            void handleConfirmAntrian();
          }}
        />
      </div>
    </div>
  );
}
