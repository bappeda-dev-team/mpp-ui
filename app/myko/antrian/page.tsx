"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, LogIn, LogOut, UserRound, X } from "lucide-react"
import QRCode from "qrcode"
import { toast } from "sonner"

import { Button } from "@/components/admin/ui/button"
import { leaveMykoAccount, useAccount } from "@/app/myko/_lib/auth-session"
import { usePengunjung } from "@/hooks/use-pengunjung"

import { DATA_LAYANAN, DATA_OPD, DATA_JENIS_LAYANAN } from "./comp/data"
import type {
  AntrianResult,
  DataAntrian,
  DataDiri,
  PilihanLayanan,
  Step,
  UserAccount,
} from "./comp/types"
import type { CreatePengunjungInput, JenisKelamin } from "./comp/types/index"
import { IppFindall } from "./comp/types/ipp"
import { LayananFindall } from "./comp/types/layanan"
import { JenisLayananFindall } from "./comp/types/jenis-layanan"
import {
  formatDateTime,
  generateKodeKunjungan,
  generateNomorAntrian,
  pilihanKey,
} from "./comp/utils"
import StepPilihOpd from "./comp/StepPilihOpd"
import StepPilihJenis from "./comp/StepPilihJenis"
import StepPilihLayanan from "./comp/StepPilihLayanan"
import StepFormData from "./comp/StepFormData"
import StepRekap from "./comp/StepRekap"
import StepHasil from "./comp/StepHasil"
import StepRating from "./comp/StepRating"
import ConfirmAntrianDialog from "./comp/ConfirmAntrianDialog"
import { PengajuanResponse } from "./comp/types/pengajuan"

const emptyForm: DataDiri = {
  nik: "",
  nama: "",
  alamat: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  email: "",
  nomor_telepon: "",
  jenis_kelamin: "",
}

function formDataFromAccount(account: UserAccount): DataDiri {
  return {
    nama: account.nama,
    alamat: account.alamat,
    email: account.email,
    nik: account.nik ?? "",
    jenis_kelamin: account.jenisKelamin,
    tempat_lahir: account.tempatLahir,
    tanggal_lahir: account.tanggalLahir,
    nomor_telepon: account.noTelp,
  }
}

function pengunjungPayload(data: DataAntrian, visitCode: string): CreatePengunjungInput {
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
  }
}

export default function AntrianPage() {
  const router = useRouter()
  const account = useAccount()
  const pengunjung = usePengunjung()
  const [step, setStep] = useState<Step>(1)
  const [selectedOPD, setSelectedOPD] = useState<IppFindall | null>(null)
  const [selectedJenis, setSelectedJenis] = useState<JenisLayananFindall | null>(null)
  const [selectedLayanan, setSelectedLayanan] = useState<LayananFindall | null>(null)
  const [pilihan, setPilihan] = useState<PilihanLayanan[]>([])
  const [formData, setFormData] = useState<DataDiri>(emptyForm)
  const [tanggalKehadiran, setTanggalKehadiran] = useState("")
  const [results, setResults] = useState<AntrianResult[]>([])
  const [visitCode, setVisitCode] = useState<string>("")
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [saran, setSaran] = useState("")
  const [ratingSubmitted, setRatingSubmitted] = useState(false)
  const [queueCounter, setQueueCounter] = useState<number>(1)

  const [LoadingPengajuan, setLoadingPengajuan] = useState<boolean>(false);
  const [ErrorPengajuan, setErrorPengajuan] = useState<boolean>(false);

  const jenisList = useMemo(() => {
    if (!selectedOPD) return []
    return DATA_JENIS_LAYANAN.filter((j) => j.opdId === selectedOPD.id)
  }, [selectedOPD])

  const layananList = useMemo(() => {
    if (!selectedOPD || !selectedJenis) return []
    return DATA_LAYANAN.filter(
      (l) => l.opdId === selectedOPD.id && l.jenisLayananId === selectedJenis.id,
    )
  }, [selectedOPD, selectedJenis])

  const canNext = useMemo(() => {
    if (step === 1) return !!selectedOPD
    if (step === 2) return !!selectedJenis && tanggalKehadiran !== ""
    if (step === 3) return !!selectedLayanan
    if (step === 4) {
      if (account) return true
      return (
        /^\d{16,}$/.test(formData.nik.trim()) &&
        formData.nama.trim() !== "" &&
        formData.alamat.trim() !== "" &&
        formData.tempat_lahir.trim() !== "" &&
        formData.tanggal_lahir !== "" &&
        formData.email.trim() !== "" &&
        formData.nomor_telepon.trim() !== "" &&
        (formData.jenis_kelamin === "L" || formData.jenis_kelamin === "P")
      )
    }
    if (step === 5) return pilihan.length > 0
    return false
  }, [step, selectedOPD, selectedJenis, selectedLayanan, formData, tanggalKehadiran, pilihan, account])

  const effectiveFormData = useMemo<DataAntrian>(
    () => ({
      ...(account ? formDataFromAccount(account) : formData),
      tanggalKehadiran,
    }),
    [account, formData, tanggalKehadiran],
  )

  const stepTitles = [
    "Pilih OPD",
    "Pilih Jenis Layanan",
    "Pilih Layanan",
    "Isi Data Pemohon",
    "Rekapitulasi Kunjungan",
    "Tiket Kunjungan Anda",
    "Rating & Saran",
  ]

  const stepDescriptions = [
    "Pilih Instansi / OPD yang Anda tuju",
    "Pilih tanggal kehadiran dan jenis pelayanan berdasarkan OPD terpilih",
    "Pilih layanan yang akan Anda ambil",
    "Isi Nama, Alamat, dan TTL untuk mendapatkan nomor antrian",
    "Periksa daftar layanan dalam kunjungan Anda",
    "Simpan atau cetak seluruh nomor antrian Anda",
    "Beri penilaian dan saran untuk peningkatan layanan",
  ]

  function goToStep(nextStep: Step) {
    setStep(nextStep)
  }

  function resetPilihanSaatIni() {
    setSelectedOPD(null)
    setSelectedJenis(null)
    setSelectedLayanan(null)
  }

  function handleBack() {
    if (step === 1) return
    if (step === 2) {
      setSelectedJenis(null)
      goToStep(1)
      return
    }
    if (step === 3) {
      setSelectedLayanan(null)
      goToStep(2)
      return
    }
    if (step === 4) {
      goToStep(3)
      return
    }
    if (step === 5) {
      goToStep(4)
      return
    }
    if (step === 6) {
      goToStep(5)
      return
    }
    if (step === 7) {
      goToStep(6)
      return
    }
  }

  function tambahPilihanSaatIni() {
    if (!selectedOPD || !selectedJenis || !selectedLayanan) return

    const item: PilihanLayanan = {
      id: pilihanKey(selectedLayanan.id),
      opd: selectedOPD,
      jenisLayanan: selectedJenis,
      layanan: selectedLayanan,
    }

    setPilihan((prev) => {
      const existingIndex = prev.findIndex((p) => p.id === item.id)
      if (existingIndex === -1) return [...prev, item]
      return prev.map((p, index) => (index === existingIndex ? item : p))
    })
  }

  function handleNext() {
    if (!canNext) return

    if (step === 1 && selectedOPD) {
      goToStep(2)
      return
    }
    if (step === 2 && selectedJenis) {
      goToStep(3)
      return
    }
    if (step === 3 && selectedLayanan) {
      goToStep(4)
      return
    }
    if (step === 4) {
      tambahPilihanSaatIni()
      goToStep(5)
      return
    }
    if (step === 5) {
      setConfirmOpen(true)
      // console.log("PILIHAN OPD : ", selectedOPD);
      // console.log("PILIHAN JENIS : ", selectedJenis);
      // console.log("PILIHAN LAYANAN : ", pilihan);
      // console.log("TANGGAL : ", tanggalKehadiran);
      return
    }
  }

  const handleConfirmAntrian = async () => {
    if (pilihan.length === 0) return

    // console.log("LAYANAN : ", pilihan);
    // console.log("PEMOHON : ", effectiveFormData);

    const username = process.env.MPP_API_BASIC_USERNAME;
    const password = process.env.MPP_API_BASIC_PASSWORD;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? '';

    // const payload = {
    //   pemohon: {
    //     nama: "Anwar Ibrahim",
    //     alamat: "Jl. Majapahit No. 109, Kel. Winongo, Kec. Manguharjo, Kota Madiun",
    //     email: "wordpalace72@gmail.com",
    //     nik: "3577020704980002",
    //     jenis_kelamin: "L",
    //     tempat_lahir: "Madiun",
    //     tanggal_lahir: "1998-04-07",
    //     nomor_telepon: "081234567890"
    //   },
    //   tanggal_kunjungan: "2026-12-01",
    //   layanan_ids: ["314aad11e00a3ed330e63c8eb1ceccbb0877bc955af9c914e195dcd836a11201", "b506d9e09f42a1611d0f80af85ea5a3e3a9dbabd541dfe3c47df11570ed71786"]
    // }
    const payload = {
      pemohon: {
        nama: effectiveFormData.nama || "unknown nama",
        alamat: effectiveFormData.alamat || "unknown alamat",
        email: effectiveFormData.email || "unknown email",
        nik: effectiveFormData.nik || "unknown NIK",
        jenis_kelamin: account
          ? (account.jenisKelamin === "laki-laki" ? "L" : "P")
          : effectiveFormData.jenis_kelamin || "unknown",
        tempat_lahir: effectiveFormData.tempat_lahir || "unknown tempat lahir",
        tanggal_lahir: effectiveFormData.tanggal_lahir || "unknwon tanggal lahir",
        nomor_telepon: effectiveFormData.nomor_telepon || "",
      },
      tanggal_kunjungan: effectiveFormData.tanggalKehadiran || "unknown tanggal kehadiran",
      layanan_ids: pilihan.map((l) => (l.id))
    }
    // console.log(payload);
    try {
      setLoadingPengajuan(true);
      const authorization = `Basic ${btoa(`${username}:${password}`)}`;
      const response = await fetch(`${baseUrl}/pendaftaran`, {
        method: "POST",
        headers: { Authorization: authorization },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        const now = new Date()
        const { tanggal, waktu } = formatDateTime(now)
        const nextVisitCode = generateKodeKunjungan(queueCounter)
        let counter = queueCounter

        const nextResults = pilihan.map((item) => {
          const nomorAntrian = generateNomorAntrian(counter)
          counter += 1
          return {
            visitCode: nextVisitCode,
            nomorAntrian,
            kodeAntrian: `${result.data.manualCode}`,
            opd: item.opd,
            jenisLayanan: item.jenisLayanan,
            layanan: item.layanan,
            tanggal,
            waktu,
            formData: effectiveFormData,
          }
        })

        setQrCodeDataUrl(result.data.barcodeToken);
        setVisitCode(nextVisitCode)
        setResults(nextResults)
        setQueueCounter(counter)
        goToStep(6)

        void pengunjung
          .post({
            ...pengunjungPayload(effectiveFormData, nextVisitCode),
            step: 6,
          })
          .catch(() => undefined)
      } else {
        alert("ERROR PENGAJUAN PENGUNJUNG");
        console.log(result);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingPengajuan(false);
    }
  }

  function handleSelectOPD(opd: IppFindall) {
    setSelectedOPD(opd)
    setSelectedJenis(null)
    setSelectedLayanan(null)
    goToStep(2)
  }

  function handleSelectJenis(jenis: JenisLayananFindall) {
    setSelectedJenis(jenis)
    setSelectedLayanan(null)
  }

  function handleTanggalKehadiranChange(value: string) {
    setTanggalKehadiran(value)
    setSelectedJenis(null)
    setSelectedLayanan(null)
  }

  function handleSelectLayanan(layanan: LayananFindall) {
    setSelectedLayanan(layanan)
    goToStep(4)
  }

  function handleRemovePilihan(id: string) {
    setPilihan((prev) => prev.filter((item) => item.id !== id))
  }

  function handleTambahLayananLain() {
    resetPilihanSaatIni()
    goToStep(1)
  }

  function handleBatalTambahLayanan() {
    resetPilihanSaatIni()
    goToStep(5)
  }

  function handleInputChange(field: keyof DataDiri, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function handleJenisKelaminChange(value: "L" | "P") {
    setFormData((prev) => ({ ...prev, jenis_kelamin: value }))
  }

  function handlePrint() {
    if (typeof window !== "undefined") {
      window.print()
    }
  }

  function resetQueue() {
    setSelectedOPD(null)
    setSelectedJenis(null)
    setSelectedLayanan(null)
    setPilihan([])
    setFormData(emptyForm)
    setTanggalKehadiran("")
    setResults([])
    setVisitCode("")
    setQrCodeDataUrl("")
    setRating(0)
    setHoveredRating(0)
    setSaran("")
    setRatingSubmitted(false)
    setStep(1)
  }

  function handleBuatBaru() {
    resetQueue()
  }

  function handleSubmitRating() {
    setRatingSubmitted(true)
    if (!visitCode) return

    void pengunjung
      .put(visitCode, {
        ...pengunjungPayload(effectiveFormData, visitCode),
        rating,
        saran,
        step: 7,
      })
      .catch(() => undefined)
  }

  function handleResetEntry() {
    void leaveMykoAccount().then(
      () => router.push("/myko"),
      () => toast.error("Gagal mengakhiri sesi warga. Silakan coba lagi."),
    )
  }

  const progressValue = ((step - 1) / 6) * 100
  const canCancelAdd = step <= 4 && pilihan.length > 0
  const nextLabel =
    step === 5
      ? pilihan.length > 1
        ? `Dapatkan ${pilihan.length} Nomor Antrian`
        : "Dapatkan Nomor Antrian"
      : "Lanjut"

  if (LoadingPengajuan) {
    return <h1>Loading...</h1>
  }
  if (ErrorPengajuan) {
    return <h1 className="text-red-500">ERROR</h1>
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-white print:bg-white">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 sm:px-8 lg:px-10 print:max-w-none print:px-6 print:py-4">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between print:hidden">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Pengambilan Nomor Antrian
            </h1>
            <p className="text-lg text-slate-600 sm:text-xl">
              Ikuti langkah berikut untuk mendapatkan nomor antrian Anda
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {account ? (
                <>
                  <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary">
                    <UserRound className="h-4 w-4" />
                    {account.nama}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetEntry}
                    className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition hover:text-slate-900"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600">
                    <UserRound className="h-4 w-4" />
                    Mode Tamu
                  </span>
                  <button
                    type="button"
                    onClick={handleResetEntry}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary transition hover:text-primary/80"
                  >
                    <LogIn className="h-4 w-4" />
                    Masuk / Daftar
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-3 md:justify-end">
            {step > 1 && (
              <Button
                variant="outline"
                size="lg"
                onClick={handleBack}
                className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-8 sm:text-xl"
              >
                <ArrowLeft className="h-6 w-6 sm:h-7 sm:w-7" />
                Kembali
              </Button>
            )}

            {canCancelAdd && (
              <Button
                variant="secondary"
                size="lg"
                onClick={handleBatalTambahLayanan}
                className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-8 sm:text-xl"
              >
                <X className="h-6 w-6 sm:h-7 sm:w-7" />
                Kembali ke Rekap
              </Button>
            )}

            {step < 7 && step !== 6 && step !== 1 && step !== 3 && (
              <Button
                size="lg"
                onClick={handleNext}
                disabled={!canNext}
                className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-50 sm:h-16 sm:px-8 sm:text-xl"
              >
                {nextLabel}
                <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7" />
              </Button>
            )}
          </div>
        </header>

        {/* Progress */}
        <div className="mb-8 space-y-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base">
                Langkah {step} / 7
              </span>
              <h2 className="text-2xl font-semibold text-slate-900 sm:text-3xl lg:text-4xl">
                {step === 4 && account ? "Konfirmasi Data Pemohon" : stepTitles[step - 1]}
              </h2>
              <p className="mt-1 text-base text-slate-600 sm:text-lg">
                {step === 4 && account
                  ? "Data diri sudah terisi dari akun Anda. Periksa kembali sebelum melanjutkan"
                  : stepDescriptions[step - 1]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5, 6, 7].map((s) => {
                const isActive = s === step
                const isDone = s < step
                return (
                  <div key={s} className="flex items-center gap-2 sm:gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg font-semibold transition sm:h-14 sm:w-14 sm:text-xl lg:h-16 lg:w-16 lg:text-2xl ${isDone
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : isActive
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-slate-300 bg-white text-slate-400"
                        }`}
                    >
                      {isDone ? <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8" /> : s}
                    </div>
                    {s < 7 && (
                      <div
                        className={`hidden h-1 w-10 rounded-full sm:block md:w-14 lg:w-16 ${s < step ? "bg-emerald-600" : "bg-slate-300"
                          }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-in-out"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <main className="flex flex-1 flex-col">
          {step === 1 && <StepPilihOpd dataOpd={DATA_OPD} selectedOPD={selectedOPD} onSelect={handleSelectOPD} />}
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
              layananList={layananList}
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
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 print:hidden">
          <div className="text-base text-slate-600 sm:text-lg">Sistem Antrian Terpadu • Sentuh untuk memilih</div>

          <div className="flex flex-wrap items-center gap-3">
            {step > 1 && (
              <Button
                variant="outline"
                size="lg"
                onClick={handleBack}
                className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
              >
                <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                Kembali
              </Button>
            )}
            {canCancelAdd && (
              <Button
                variant="secondary"
                size="lg"
                onClick={handleBatalTambahLayanan}
                className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
                Kembali ke Rekap
              </Button>
            )}
            {step < 7 && step !== 6 && step !== 1 && step !== 3 && (
              <Button
                size="lg"
                onClick={handleNext}
                disabled={!canNext}
                className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
              >
                {nextLabel}
                <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </Button>
            )}
          </div>
        </footer>

        <ConfirmAntrianDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          pilihan={pilihan}
          formData={effectiveFormData}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false)
            handleConfirmAntrian()
          }}
        />
      </div>
    </div>
  )
}
