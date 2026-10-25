"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, CheckCircle2, Printer, Clock, Star } from "lucide-react"
import QRCode from "qrcode"

import { Button } from "@/components/admin/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/admin/ui/alert-dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Input } from "@/components/admin/ui/input"
import { Label } from "@/components/admin/ui/label"
import { Separator } from "@/components/admin/ui/separator"
import { Textarea } from "@/components/admin/ui/textarea"

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7

type OPD = {
  id: string
  kode: string
  nama: string
  deskripsi?: string
}

type JenisLayanan = {
  id: string
  kode: string
  nama: string
  opdId: string
  jamBuka?: string
  jamTutup?: string
}

type Layanan = {
  id: string
  kode: string
  nama: string
  jenisLayananId: string
  opdId: string
  estimasiMenit?: number
}

type FormData = {
  nama: string
  alamat: string
  tempatLahir: string
  tanggalLahir: string
  tanggalKehadiran: string
  email: string
  noTelp: string
  jenisKelamin: "laki-laki" | "perempuan" | ""
}

type AntrianResult = {
  nomorAntrian: string
  kodeAntrian: string
  opd: OPD
  jenisLayanan: JenisLayanan
  layanan: Layanan
  tanggal: string
  waktu: string
  formData: FormData
}

const DATA_OPD: OPD[] = [
  {
    id: "dinkes",
    kode: "DKS",
    nama: "Dinas Kesehatan",
    deskripsi: "Pelayanan kesehatan dan administrasi kesehatan",
  },
  {
    id: "disdukcapil",
    kode: "DDC",
    nama: "Dukcapil",
    deskripsi: "KTP, KK, Akta Kelahiran, Akta Kematian",
  },
  {
    id: "pu",
    kode: "DPU",
    nama: "Dinas PUPR",
    deskripsi: "Perizinan dan pelayanan teknis",
  },
  {
    id: "perizinan",
    kode: "DPZ",
    nama: "Dinas Perizinan",
    deskripsi: "Izin usaha dan rekomendasi perizinan",
  },
  {
    id: "sosial",
    kode: "DSS",
    nama: "Dinas Sosial",
    deskripsi: "Bantuan sosial dan pelayanan masyarakat",
  },
]

const DATA_JENIS_LAYANAN: JenisLayanan[] = [
  // DINKES
  { id: "umum", kode: "UM", nama: "Layanan Umum", opdId: "dinkes", jamBuka: "08:00", jamTutup: "15:00" },
  { id: "bpjs", kode: "BJ", nama: "Layanan BPJS", opdId: "dinkes", jamBuka: "08:00", jamTutup: "14:00" },
  { id: "vaksin", kode: "VK", nama: "Layanan Vaksinasi", opdId: "dinkes", jamBuka: "08:30", jamTutup: "13:00" },
  // DISDUKCAPIL
  { id: "pencatatan", kode: "PC", nama: "Pencatatan Sipil", opdId: "disdukcapil", jamBuka: "08:00", jamTutup: "15:00" },
  { id: "penerbitan", kode: "PB", nama: "Penerbitan Dokumen", opdId: "disdukcapil", jamBuka: "08:00", jamTutup: "15:00" },
  { id: "verifikasi", kode: "VF", nama: "Verifikasi & Legalisir", opdId: "disdukcapil", jamBuka: "08:00", jamTutup: "14:30" },
  // PUPR
  { id: "teknis", kode: "TK", nama: "Pelayanan Teknis", opdId: "pu", jamBuka: "08:00", jamTutup: "15:00" },
  { id: "perijinan", kode: "PJ", nama: "Perizinan Teknis", opdId: "pu", jamBuka: "08:00", jamTutup: "15:00" },
  // PERIZINAN
  { id: "izin-usaha", kode: "IU", nama: "Izin Usaha", opdId: "perizinan", jamBuka: "08:00", jamTutup: "15:00" },
  { id: "rekomendasi", kode: "RK", nama: "Rekomendasi", opdId: "perizinan", jamBuka: "08:00", jamTutup: "14:30" },
  // SOSIAL
  { id: "bansos", kode: "BS", nama: "Bantuan Sosial", opdId: "sosial", jamBuka: "08:00", jamTutup: "15:00" },
  { id: "rehabilitasi", kode: "RH", nama: "Rehabilitasi Sosial", opdId: "sosial", jamBuka: "08:00", jamTutup: "14:00" },
]

const DATA_LAYANAN: Layanan[] = [
  // DINKES - UMUM
  { id: "rawat-jalan", kode: "RJ", nama: "Pendaftaran Rawat Jalan", jenisLayananId: "umum", opdId: "dinkes", estimasiMenit: 5 },
  { id: "konsultasi", kode: "KS", nama: "Konsultasi Umum", jenisLayananId: "umum", opdId: "dinkes", estimasiMenit: 5 },
  { id: "cek-tekanan", kode: "CT", nama: "Pemeriksaan Tekanan Darah", jenisLayananId: "umum", opdId: "dinkes", estimasiMenit: 2 },
  // DINKES - BPJS
  { id: "bpjs-daftar", kode: "BD", nama: "Pendaftaran BPJS", jenisLayananId: "bpjs", opdId: "dinkes", estimasiMenit: 5 },
  { id: "bpjs-rujukan", kode: "BR", nama: "Pengajuan Rujukan BPJS", jenisLayananId: "bpjs", opdId: "dinkes", estimasiMenit: 5 },
  // DINKES - VAKSIN
  { id: "vaksin-anak", kode: "VA", nama: "Vaksinasi Anak", jenisLayananId: "vaksin", opdId: "dinkes", estimasiMenit: 3 },
  { id: "vaksin-dewasa", kode: "VD", nama: "Vaksinasi Dewasa", jenisLayananId: "vaksin", opdId: "dinkes", estimasiMenit: 3 },
  // DUKCAPIL - PENCATATAN
  { id: "akta-lahir", kode: "AL", nama: "Akta Kelahiran", jenisLayananId: "pencatatan", opdId: "disdukcapil", estimasiMenit: 10 },
  { id: "akta-mati", kode: "AM", nama: "Akta Kematian", jenisLayananId: "pencatatan", opdId: "disdukcapil", estimasiMenit: 10 },
  { id: "perkawinan", kode: "PK", nama: "Akta Perkawinan/Perceraian", jenisLayananId: "pencatatan", opdId: "disdukcapil", estimasiMenit: 10 },
  // DUKCAPIL - PENERBITAN
  { id: "ktp-baru", kode: "KB", nama: "Penerbitan KTP Baru", jenisLayananId: "penerbitan", opdId: "disdukcapil", estimasiMenit: 5 },
  { id: "kk-baru", kode: "KK", nama: "Penerbitan KK Baru/Perubahan", jenisLayananId: "penerbitan", opdId: "disdukcapil", estimasiMenit: 5 },
  { id: "kia", kode: "KI", nama: "Penerbitan KIA", jenisLayananId: "penerbitan", opdId: "disdukcapil", estimasiMenit: 5 },
  // DUKCAPIL - VERIFIKASI
  { id: "legalisir", kode: "LG", nama: "Legalisir Dokumen", jenisLayananId: "verifikasi", opdId: "disdukcapil", estimasiMenit: 2 },
  { id: "verif-dok", kode: "VD", nama: "Verifikasi Dokumen", jenisLayananId: "verifikasi", opdId: "disdukcapil", estimasiMenit: 2 },
  // PUPR - TEKNIS
  { id: "konsul-teknis", kode: "KT", nama: "Konsultasi Teknis", jenisLayananId: "teknis", opdId: "pu", estimasiMenit: 10 },
  { id: "info-teknis", kode: "IT", nama: "Informasi Teknis", jenisLayananId: "teknis", opdId: "pu", estimasiMenit: 5 },
  // PUPR - PERIJINAN
  { id: "ijin-lokasi", kode: "IL", nama: "Izin Lokasi", jenisLayananId: "perijinan", opdId: "pu", estimasiMenit: 15 },
  { id: "ijin-prinsip", kode: "IP", nama: "Izin Prinsip", jenisLayananId: "perijinan", opdId: "pu", estimasiMenit: 15 },
  // PERIZINAN - IZIN USAHA
  { id: "nib", kode: "NB", nama: "Pendaftaran NIB", jenisLayananId: "izin-usaha", opdId: "perizinan", estimasiMenit: 10 },
  { id: "siup", kode: "SU", nama: "Pengurusan SIUP", jenisLayananId: "izin-usaha", opdId: "perizinan", estimasiMenit: 10 },
  // PERIZINAN - REKOMENDASI
  { id: "rek-umum", kode: "RU", nama: "Rekomendasi Umum", jenisLayananId: "rekomendasi", opdId: "perizinan", estimasiMenit: 10 },
  { id: "rek-teknis", kode: "RT", nama: "Rekomendasi Teknis", jenisLayananId: "rekomendasi", opdId: "perizinan", estimasiMenit: 10 },
  // SOSIAL - BANSOS
  { id: "daftar-bansos", kode: "DB", nama: "Pendaftaran Bantuan Sosial", jenisLayananId: "bansos", opdId: "sosial", estimasiMenit: 10 },
  { id: "info-bansos", kode: "IB", nama: "Informasi Bantuan Sosial", jenisLayananId: "bansos", opdId: "sosial", estimasiMenit: 5 },
  // SOSIAL - REHABILITASI
  { id: "rehab-sosial", kode: "RS", nama: "Rehabilitasi Sosial", jenisLayananId: "rehabilitasi", opdId: "sosial", estimasiMenit: 10 },
  { id: "asesmen-sos", kode: "AS", nama: "Asesmen Sosial", jenisLayananId: "rehabilitasi", opdId: "sosial", estimasiMenit: 10 },
]

function padNumber(num: number, length = 3) {
  return num.toString().padStart(length, "0")
}

function formatDateTime(date: Date) {
  const tanggal = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
  }).format(date)

  const waktu = new Intl.DateTimeFormat("id-ID", {
    timeStyle: "medium",
    hour12: false,
  }).format(date)

  return { tanggal, waktu }
}

function generateNomorAntrian(counter: number) {
  return padNumber(counter, 3)
}

export default function AntrianPage() {
  const [step, setStep] = useState<Step>(1)
  const [selectedOPD, setSelectedOPD] = useState<OPD | null>(null)
  const [selectedJenis, setSelectedJenis] = useState<JenisLayanan | null>(null)
  const [selectedLayanan, setSelectedLayanan] = useState<Layanan | null>(null)
  const [formData, setFormData] = useState<FormData>({
    nama: "",
    alamat: "",
    tempatLahir: "",
    tanggalLahir: "",
    tanggalKehadiran: "",
    email: "",
    noTelp: "",
    jenisKelamin: "",
  })
  const [result, setResult] = useState<AntrianResult | null>(null)
  const [queueCounter, setQueueCounter] = useState<number>(1)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [saran, setSaran] = useState("")
  const [ratingSubmitted, setRatingSubmitted] = useState(false)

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
    if (step === 2) return !!selectedJenis
    if (step === 3) return !!selectedLayanan
    if (step === 4) {
      return (
        formData.nama.trim() !== "" &&
        formData.alamat.trim() !== "" &&
        formData.tempatLahir.trim() !== "" &&
        formData.tanggalLahir !== "" &&
        formData.tanggalKehadiran !== "" &&
        formData.email.trim() !== "" &&
        formData.noTelp.trim() !== "" &&
        (formData.jenisKelamin === "laki-laki" || formData.jenisKelamin === "perempuan")
      )
    }
    if (step === 5) return true
    return false
  }, [step, selectedOPD, selectedJenis, selectedLayanan, formData])

  const stepTitles = [
    "Pilih OPD",
    "Pilih Jenis Layanan",
    "Pilih Layanan",
    "Isi Data Pemohon",
    "Rekapitulasi Isian",
    "Nomor Antrian Anda",
    "Rating & Saran",
  ]

  const stepDescriptions = [
    "Pilih Instansi / OPD yang Anda tuju",
    "Pilih jenis pelayanan berdasarkan OPD terpilih",
    "Pilih layanan yang akan Anda ambil",
    "Isi Nama, Alamat, dan TTL untuk mendapatkan nomor antrian",
    "Periksa kembali seluruh pilihan dan isian Anda",
    "Simpan atau cetak nomor antrian Anda",
    "Beri penilaian dan saran untuk peningkatan layanan",
  ]

  function goToStep(nextStep: Step) {
    setStep(nextStep)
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
      goToStep(7)
      return
    }
    if (step === 7) {
      goToStep(6)
      return
    }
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
    if (step === 3 && selectedOPD && selectedJenis && selectedLayanan) {
      goToStep(4)
      return
    }
    if (step === 4) {
      goToStep(5)
      return
    }
    if (step === 5) {
      setConfirmOpen(true)
      return
    }
  }

  function handleConfirmAntrian() {
    if (!selectedOPD || !selectedJenis || !selectedLayanan) return

    const now = new Date()
    const { tanggal, waktu } = formatDateTime(now)
    const nomorAntrian = generateNomorAntrian(queueCounter)
    const kodeAntrian = `${selectedOPD.kode}-${selectedJenis.kode}-${selectedLayanan.kode}-${nomorAntrian}`

    setResult({
      nomorAntrian,
      kodeAntrian,
      opd: selectedOPD,
      jenisLayanan: selectedJenis,
      layanan: selectedLayanan,
      tanggal,
      waktu,
      formData,
    })

    setQueueCounter((prev) => prev + 1)
    goToStep(6)
  }

  function handleSelectOPD(opd: OPD) {
    setSelectedOPD(opd)
    setSelectedJenis(null)
    setSelectedLayanan(null)
    setResult(null)
    setFormData({
      nama: "",
      alamat: "",
      tempatLahir: "",
      tanggalLahir: "",
      tanggalKehadiran: "",
      email: "",
      noTelp: "",
      jenisKelamin: "",
    })
    goToStep(2)
  }

  function handleSelectJenis(jenis: JenisLayanan) {
    setSelectedJenis(jenis)
    setSelectedLayanan(null)
    setResult(null)
    setFormData({
      nama: "",
      alamat: "",
      tempatLahir: "",
      tanggalLahir: "",
      tanggalKehadiran: "",
      email: "",
      noTelp: "",
      jenisKelamin: "",
    })
    goToStep(3)
  }

  function handleSelectLayanan(layanan: Layanan) {
    setSelectedLayanan(layanan)
    setResult(null)
    setFormData({
      nama: "",
      alamat: "",
      tempatLahir: "",
      tanggalLahir: "",
      tanggalKehadiran: "",
      email: "",
      noTelp: "",
      jenisKelamin: "",
    })
    goToStep(4)
  }

  function handleInputChange(field: keyof FormData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function handleJenisKelaminChange(value: "laki-laki" | "perempuan") {
    setFormData((prev) => ({ ...prev, jenisKelamin: value }))
  }

  function handlePrint() {
    if (typeof window !== "undefined") {
      window.print()
    }
  }

  useEffect(() => {
    async function generateQr() {
      if (!result) {
        setQrCodeDataUrl("")
        return
      }

      try {
        const qrText = `ANTRIAN|OPD:${result.opd.kode}|JENIS:${result.jenisLayanan.kode}|LAYANAN:${result.layanan.kode}|NOMOR:${result.nomorAntrian}|KODE:${result.kodeAntrian}|TANGGAL:${result.tanggal}|WAKTU:${result.waktu}|KEHADIRAN:${result.formData.tanggalKehadiran}`
        const dataUrl = await QRCode.toDataURL(qrText, {
          width: 256,
          margin: 1,
          errorCorrectionLevel: "M",
        })
        setQrCodeDataUrl(dataUrl)
      } catch (error) {
        setQrCodeDataUrl("")
      }
    }

    generateQr()
  }, [result])

  function handleBuatBaru() {
    setSelectedOPD(null)
    setSelectedJenis(null)
    setSelectedLayanan(null)
    setFormData({
      nama: "",
      alamat: "",
      tempatLahir: "",
      tanggalLahir: "",
      tanggalKehadiran: "",
      email: "",
      noTelp: "",
      jenisKelamin: "",
    })
    setResult(null)
    setQrCodeDataUrl("")
    setRating(0)
    setHoveredRating(0)
    setSaran("")
    setRatingSubmitted(false)
    setStep(1)
  }

  const progressValue = ((step - 1) / 6) * 100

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

            {step < 7 && step !== 6 && step !== 1 && step !== 2 && step !== 3 && (
              <Button
                size="lg"
                onClick={handleNext}
                disabled={!canNext}
                className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-50 sm:h-16 sm:px-8 sm:text-xl"
              >
                {step === 5 ? "Dapatkan Nomor Antrian" : "Lanjut"}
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
                {stepTitles[step - 1]}
              </h2>
              <p className="mt-1 text-base text-slate-600 sm:text-lg">
                {stepDescriptions[step - 1]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5, 6, 7].map((s) => {
                const isActive = s === step
                const isDone = s < step
                return (
                  <div key={s} className="flex items-center gap-2 sm:gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg font-semibold transition sm:h-14 sm:w-14 sm:text-xl lg:h-16 lg:w-16 lg:text-2xl ${
                        isDone
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                          : isActive
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-slate-300 bg-white text-slate-400"
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8" /> : s}
                    </div>
                    {s < 7 && (
                      <div
                        className={`hidden h-1 w-10 rounded-full sm:block md:w-14 lg:w-16 ${
                          s < step ? "bg-emerald-600" : "bg-slate-300"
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
          {/* STEP 1 */}
          {step === 1 && (
            <section className="flex flex-1 flex-col gap-8">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {DATA_OPD.map((opd) => {
                  const isSelected = selectedOPD?.id === opd.id
                  return (
                    <Card
                      key={opd.id}
                      onClick={() => handleSelectOPD(opd)}
                      className={`group relative cursor-pointer overflow-hidden border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.995] ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <CardHeader className="flex flex-col items-start gap-4 p-6 sm:p-7 lg:p-8">
                        <div className="flex w-full items-start justify-between gap-4">
                          <div
                            className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold tracking-tight shadow-sm sm:h-20 sm:w-20 sm:text-2xl lg:h-24 lg:w-24 lg:text-3xl ${
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-slate-900 text-white"
                            }`}
                          >
                            {opd.kode}
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">
                            {opd.nama}
                          </CardTitle>
                          {opd.deskripsi && (
                            <CardDescription className="text-base leading-relaxed text-slate-600 sm:text-lg lg:text-xl">
                              {opd.deskripsi}
                            </CardDescription>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                          <span className="font-medium text-slate-700">Kode OPD</span>
                          <span className="font-semibold tracking-wide text-slate-900">
                            {opd.kode}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </section>
          )}

          {/* STEP 2 */}
          {step === 2 && selectedOPD && (
            <section className="flex flex-1 flex-col gap-8">
              <Card className="border-slate-200 bg-white shadow-sm">
                <CardHeader className="p-6 sm:p-7 lg:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-6">
                    <div className="flex flex-col gap-3">
                      <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                        OPD Terpilih
                      </CardDescription>
                      <CardTitle className="text-3xl sm:text-4xl lg:text-5xl">
                        {selectedOPD.nama}
                      </CardTitle>
                      <p className="text-lg text-slate-600 sm:text-xl">
                        {selectedOPD.deskripsi}
                      </p>
                    </div>
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-xl font-bold text-white shadow-sm sm:h-20 sm:w-20 sm:text-2xl lg:h-24 lg:w-24 lg:text-3xl">
                      {selectedOPD.kode}
                    </div>
                  </div>
                </CardHeader>
              </Card>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {jenisList.map((jenis) => {
                  const isSelected = selectedJenis?.id === jenis.id
                  return (
                    <Card
                      key={jenis.id}
                      onClick={() => handleSelectJenis(jenis)}
                      className={`group cursor-pointer border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.995] ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <CardHeader className="flex flex-col gap-4 p-6 sm:p-7 lg:p-8">
                        <div className="flex items-start justify-between gap-4">
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold tracking-wide shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl ${
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-slate-900 text-white"
                            }`}
                          >
                            {jenis.kode}
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />
                          )}
                        </div>
                        <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">
                          {jenis.nama}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                          <span className="font-medium text-slate-700">Kode Jenis</span>
                          <span className="font-semibold tracking-wide text-slate-900">
                            {jenis.kode}
                          </span>
                        </div>
                        {(jenis.jamBuka || jenis.jamTutup) && (
                          <div className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                            <Clock className="text-blue-900"/>
                            <span className="font-semibold text-blue-900 text-sm">
                              {jenis.jamBuka || "-"} - {jenis.jamTutup || "-"} WIB
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {jenisList.length === 0 && (
                <Card className="border-dashed border-slate-300 bg-slate-50">
                  <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14 lg:py-16">
                    <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
                      Tidak ada jenis layanan tersedia untuk OPD ini
                    </p>
                  </CardContent>
                </Card>
              )}
            </section>
          )}

          {/* STEP 3 */}
          {step === 3 && selectedOPD && selectedJenis && (
            <section className="flex flex-1 flex-col gap-8">
              <Card className="border-slate-200 bg-white shadow-sm">
                <CardHeader className="p-6 sm:p-7 lg:p-8">
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-start justify-between gap-6">
                      <div className="flex flex-col gap-3">
                        <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                          OPD Terpilih
                        </CardDescription>
                        <CardTitle className="text-2xl sm:text-3xl lg:text-4xl">
                          {selectedOPD.nama}
                        </CardTitle>
                      </div>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                        {selectedOPD.kode}
                      </div>
                    </div>

                    <Separator />

                    <div className="flex flex-wrap items-start justify-between gap-6">
                      <div className="flex flex-col gap-2">
                        <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                          Jenis Layanan
                        </CardDescription>
                        <CardTitle className="text-2xl sm:text-3xl lg:text-4xl">
                          {selectedJenis.nama}
                        </CardTitle>
                      </div>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                        {selectedJenis.kode}
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {layananList.map((layanan) => {
                  const isSelected = selectedLayanan?.id === layanan.id
                  return (
                    <Card
                      key={layanan.id}
                      onClick={() => handleSelectLayanan(layanan)}
                      className={`group cursor-pointer border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.995] ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <CardHeader className="flex flex-col gap-4 p-6 sm:p-7 lg:p-8">
                        <div className="flex items-start justify-between gap-4">
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold tracking-wide shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl ${
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-slate-900 text-white"
                            }`}
                          >
                            {layanan.kode}
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="h-8 w-8 text-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10" />
                          )}
                        </div>
                        <CardTitle className="text-2xl leading-tight sm:text-3xl lg:text-4xl">
                          {layanan.nama}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:px-7 sm:pb-7 lg:px-8 lg:pb-8">
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                          <span className="font-medium text-slate-700">Kode Layanan</span>
                          <span className="font-semibold tracking-wide text-slate-900">
                            {layanan.kode}
                          </span>
                        </div>
                        {layanan.estimasiMenit !== undefined && (
                          <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3 text-base sm:px-5 sm:py-4 sm:text-lg lg:text-xl">
                            <span className="font-medium text-blue-800">Estimasi Waktu</span>
                            <span className="font-semibold text-blue-900">
                              ± {layanan.estimasiMenit} Menit
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {layananList.length === 0 && (
                <Card className="border-dashed border-slate-300 bg-slate-50">
                  <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14 lg:py-16">
                    <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
                      Tidak ada layanan tersedia untuk pilihan ini
                    </p>
                  </CardContent>
                </Card>
              )}
            </section>
          )}

          {/* STEP 4 - FORM */}
          {step === 4 && selectedOPD && selectedJenis && selectedLayanan && (
            <section className="flex flex-1 flex-col items-center justify-center gap-8">
              <Card className="w-full max-w-4xl border-slate-200 bg-white shadow-lg">
                <CardHeader className="flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
                  <div className="flex flex-col gap-4">
                    <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                      Data Pemohon
                    </CardDescription>
                    <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
                      Isi Data Diri Anda
                    </CardTitle>
                    <p className="text-lg text-slate-600 sm:text-xl">
                      Silakan lengkapi data berikut untuk melanjutkan pengambilan nomor antrian
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 sm:px-8 sm:py-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-base font-medium uppercase tracking-wide text-slate-500 sm:text-lg">
                          Layanan Dipilih
                        </span>
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {selectedOPD.nama} • {selectedJenis.nama} • {selectedLayanan.nama}
                        </span>
                      </div>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:text-xl lg:h-20 lg:w-20 lg:text-2xl">
                        {selectedLayanan.kode}
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-8 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-12 lg:pb-14">
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                      <Label htmlFor="nama" className="text-lg font-medium text-slate-900 sm:text-xl">
                        Nama Lengkap
                      </Label>
                      <Input
                        id="nama"
                        type="text"
                        value={formData.nama}
                        onChange={(e) => handleInputChange("nama", e.target.value)}
                        placeholder="Masukkan nama lengkap sesuai identitas"
                        className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        autoComplete="name"
                      />
                    </div>

                    <div className="flex flex-col gap-3">
                      <Label htmlFor="alamat" className="text-lg font-medium text-slate-900 sm:text-xl">
                        Alamat
                      </Label>
                      <Input
                        id="alamat"
                        type="text"
                        value={formData.alamat}
                        onChange={(e) => handleInputChange("alamat", e.target.value)}
                        placeholder="Masukkan alamat lengkap"
                        className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        autoComplete="address-line1"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="flex flex-col gap-3">
                        <Label htmlFor="tempatLahir" className="text-lg font-medium text-slate-900 sm:text-xl">
                          Tempat Lahir
                        </Label>
                        <Input
                          id="tempatLahir"
                          type="text"
                          value={formData.tempatLahir}
                          onChange={(e) => handleInputChange("tempatLahir", e.target.value)}
                          placeholder="Contoh: Jakarta"
                          className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        />
                      </div>

                      <div className="flex flex-col gap-3">
                        <Label htmlFor="tanggalLahir" className="text-lg font-medium text-slate-900 sm:text-xl">
                          Tanggal Lahir
                        </Label>
                        <Input
                          id="tanggalLahir"
                          type="date"
                          value={formData.tanggalLahir}
                          onChange={(e) => handleInputChange("tanggalLahir", e.target.value)}
                          className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        />
                      </div>

                      <div className="flex flex-col gap-3">
                        <Label htmlFor="tanggalKehadiran" className="text-lg font-medium text-slate-900 sm:text-xl">
                          Tanggal Kehadiran
                        </Label>
                        <Input
                          id="tanggalKehadiran"
                          type="date"
                          value={formData.tanggalKehadiran}
                          onChange={(e) => handleInputChange("tanggalKehadiran", e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                          className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <Label htmlFor="email" className="text-lg font-medium text-slate-900 sm:text-xl">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="Masukkan alamat email"
                        className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        autoComplete="email"
                      />
                    </div>

                    <div className="flex flex-col gap-3">
                      <Label htmlFor="noTelp" className="text-lg font-medium text-slate-900 sm:text-xl">
                        Nomor Telepon
                      </Label>
                      <Input
                        id="noTelp"
                        type="tel"
                        value={formData.noTelp}
                        onChange={(e) => handleInputChange("noTelp", e.target.value)}
                        placeholder="Masukkan nomor telepon"
                        className="h-14 text-lg shadow-sm sm:h-16 sm:text-xl"
                        autoComplete="tel"
                      />
                    </div>

                    <div className="flex flex-col gap-4">
                      <Label className="text-lg font-medium text-slate-900 sm:text-xl">
                        Jenis Kelamin
                      </Label>
                      <div className="flex flex-wrap items-center gap-6">
                        <label className="flex items-center gap-3 text-lg font-medium text-slate-900 sm:text-xl">
                          <input
                            type="checkbox"
                            checked={formData.jenisKelamin === "laki-laki"}
                            onChange={() => handleJenisKelaminChange("laki-laki")}
                            className="h-6 w-6 rounded border-slate-300 text-primary focus:ring-primary sm:h-7 sm:w-7"
                          />
                          Laki-laki
                        </label>
                        <label className="flex items-center gap-3 text-lg font-medium text-slate-900 sm:text-xl">
                          <input
                            type="checkbox"
                            checked={formData.jenisKelamin === "perempuan"}
                            onChange={() => handleJenisKelaminChange("perempuan")}
                            className="h-6 w-6 rounded border-slate-300 text-primary focus:ring-primary sm:h-7 sm:w-7"
                          />
                          Perempuan
                        </label>
                      </div>
                    </div>
                  </div>

                  <p className="text-base text-slate-600 sm:text-lg">
                    Pastikan data yang Anda isi sudah benar sebelum mendapatkan nomor antrian.
                  </p>
                </CardContent>
              </Card>
            </section>
          )}

          {/* STEP 5 - REKAP */}
          {step === 5 && selectedOPD && selectedJenis && selectedLayanan && (
            <section className="flex flex-1 flex-col items-center justify-center gap-8">
              <Card className="w-full max-w-5xl border-slate-200 bg-white shadow-lg">
                <CardHeader className="flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
                  <div className="flex flex-col gap-4">
                    <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                      Rekapitulasi Isian
                    </CardDescription>
                    <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
                      Periksa Kembali Data Anda
                    </CardTitle>
                    <p className="text-lg text-slate-600 sm:text-xl">
                      Pastikan seluruh pilihan dan isian sudah benar sebelum mengambil nomor antrian
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-8 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-12 lg:pb-14">
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 sm:px-6 sm:py-6">
                      <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                        OPD Dipilih
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {selectedOPD.nama}
                        </span>
                        <span className="rounded-full bg-slate-900 px-4 py-1.5 text-base font-semibold tracking-wide text-white shadow-sm sm:text-lg">
                          {selectedOPD.kode}
                        </span>
                      </div>
                      {selectedOPD.deskripsi && (
                        <span className="text-base text-slate-600 sm:text-lg">
                          {selectedOPD.deskripsi}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 sm:px-6 sm:py-6">
                      <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                        Jenis Layanan Dipilih
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {selectedJenis.nama}
                        </span>
                        <span className="rounded-full bg-slate-900 px-4 py-1.5 text-base font-semibold tracking-wide text-white shadow-sm sm:text-lg">
                          {selectedJenis.kode}
                        </span>
                      </div>
                      {(selectedJenis.jamBuka || selectedJenis.jamTutup) && (
                        <span className="text-base text-slate-600 sm:text-lg">
                          Jam layanan: {selectedJenis.jamBuka || "-"} - {selectedJenis.jamTutup || "-"} WIB
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 sm:px-6 sm:py-6">
                      <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                        Layanan Dipilih
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {selectedLayanan.nama}
                        </span>
                        <span className="rounded-full bg-slate-900 px-4 py-1.5 text-base font-semibold tracking-wide text-white shadow-sm sm:text-lg">
                          {selectedLayanan.kode}
                        </span>
                      </div>
                      {selectedLayanan.estimasiMenit !== undefined && (
                        <span className="text-base text-slate-600 sm:text-lg">
                          Estimasi waktu: ± {selectedLayanan.estimasiMenit} Menit
                        </span>
                      )}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-6 sm:py-6">
                      <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                        Isian Formulir
                      </span>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                          <span className="text-base text-slate-500 sm:text-lg">Nama Lengkap</span>
                          <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                            {formData.nama}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-base text-slate-500 sm:text-lg">Jenis Kelamin</span>
                          <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                            {formData.jenisKelamin === "laki-laki" ? "Laki-laki" : "Perempuan"}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-base text-slate-500 sm:text-lg">Tempat, Tanggal Lahir</span>
                          <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                            {formData.tempatLahir},{" "}
                            {new Date(formData.tanggalLahir).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-base text-slate-500 sm:text-lg">Email</span>
                          <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                            {formData.email}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-base text-slate-500 sm:text-lg">Nomor Telepon</span>
                          <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                            {formData.noTelp}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-base text-slate-500 sm:text-lg">Tanggal Kehadiran</span>
                          <span className="text-lg font-semibold text-green-600 sm:text-xl">
                            {new Date(formData.tanggalKehadiran).toLocaleDateString("id-ID", {
                              weekday: "long",
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <span className="text-base text-slate-500 sm:text-lg">Alamat</span>
                          <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                            {formData.alamat}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-base text-slate-600 sm:text-lg">
                    Jika data sudah benar, lanjutkan untuk mengambil nomor antrian Anda.
                  </p>
                </CardContent>
              </Card>
            </section>
          )}

          {/* STEP 6 - HASIL */}
          {step === 6 && result && (
            <section className="flex flex-1 flex-col items-center justify-center gap-8 print:flex-1 print:justify-start">
              <Card className="w-full max-w-5xl border-2 border-emerald-200 bg-white shadow-xl print:shadow-none">
                <CardHeader className="flex flex-col items-center gap-6 px-6 py-10 text-center sm:px-10 sm:py-14 lg:px-14 lg:py-16 print:py-8">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 shadow-sm sm:h-28 sm:w-28 lg:h-32 lg:w-32 print:hidden">
                    <CheckCircle2 className="h-14 w-14 text-emerald-600 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <CardDescription className="text-lg uppercase tracking-[0.2em] text-emerald-700 sm:text-xl">
                      pendaftaran Berhasil
                    </CardDescription>
                    <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
                      {result.opd.nama}
                    </CardTitle>
                    {/* <p className="text-lg text-slate-600 sm:text-xl lg:text-2xl">
                      {result.jenisLayanan.nama} • {result.layanan.nama}
                    </p> */}
                  </div>

                  <div className="flex w-full flex-col items-center gap-8 rounded-3xl border border-emerald-100 bg-linear-to-b from-emerald-50 to-white px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
                    <div className="flex flex-col items-center gap-6">
                      {/* <span className="text-base font-medium uppercase tracking-wide text-slate-600 sm:text-lg lg:text-xl">
                        Nomor Antrian Anda
                      </span> */}
                      <div className="flex flex-col items-center gap-6">
                        {/* <span className="text-8xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-9xl lg:text-[12rem] xl:text-[14rem]">
                          {result.nomorAntrian}
                        </span> */}
                        <span className="rounded-full bg-slate-900 px-6 py-2 text-lg font-semibold tracking-wide text-white shadow-sm sm:px-8 sm:py-3 sm:text-xl lg:text-2xl">
                          {result.kodeAntrian}
                        </span>
                        {qrCodeDataUrl && (
                          <div className="flex flex-col items-center gap-4 rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-8">
                            <img
                              src={qrCodeDataUrl}
                              alt="QR Code Nomor Antrian"
                              className="h-48 w-48 sm:h-56 sm:w-56 lg:h-64 lg:w-64"
                            />
                            <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base">
                              Scan QR Code
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator className="w-full max-w-3xl" />

                    <div className="grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          OPD
                        </span>
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {result.opd.nama}
                        </span>
                        {/* <span className="text-base text-slate-600 sm:text-lg lg:text-xl">
                          Kode: {result.opd.kode}
                        </span> */}
                      </div>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          Jenis Layanan
                        </span>
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {result.jenisLayanan.nama}
                        </span>
                        {/* <span className="text-base text-slate-600 sm:text-lg lg:text-xl">
                          Kode: {result.jenisLayanan.kode}
                        </span> */}
                      </div>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6 sm:col-span-2">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          Layanan
                        </span>
                        <span className="text-xl font-semibold text-slate-900 sm:text-2xl lg:text-3xl">
                          {result.layanan.nama}
                        </span>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-slate-600 sm:text-lg lg:text-xl">
                          <span>Kode: {result.layanan.kode}</span>
                          {result.layanan.estimasiMenit !== undefined && (
                            <span>• Estimasi: ± {result.layanan.estimasiMenit} Menit</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6 sm:col-span-2">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          Data Pemohon
                        </span>
                        <div className="flex flex-col gap-2 text-left text-base text-slate-700 sm:text-lg lg:text-xl">
                          <span>
                            <span className="font-medium text-slate-900">Nama:</span> {result.formData.nama}
                          </span>
                          <span>
                            <span className="font-medium text-slate-900">Jenis Kelamin:</span>{" "}
                            {result.formData.jenisKelamin === "laki-laki" ? "Laki-laki" : "Perempuan"}
                          </span>
                          <span>
                            <span className="font-medium text-slate-900">Alamat:</span> {result.formData.alamat}
                          </span>
                          <span>
                            <span className="font-medium text-slate-900">TTL:</span> {result.formData.tempatLahir},{" "}
                            {new Date(result.formData.tanggalLahir).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                          <span>
                            <span className="font-medium text-slate-900">Email:</span> {result.formData.email}
                          </span>
                          <span>
                            <span className="font-medium text-slate-900">No. Telepon:</span> {result.formData.noTelp}
                          </span>
                          <span>
                            <span className="font-medium text-slate-900">Tanggal Kehadiran:</span>{" "}
                            {new Date(result.formData.tanggalKehadiran).toLocaleDateString("id-ID", {
                              weekday: "long",
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          Tanggal Pengambilan
                        </span>
                        <span className="text-lg font-medium text-slate-900 sm:text-xl lg:text-2xl">
                          {result.tanggal}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-green-500 sm:px-6 sm:py-6">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          Tanggal Kehadiran
                        </span>
                        <span className="text-lg font-medium text-slate-900 sm:text-xl lg:text-2xl">
                          {new Date(result.formData.tanggalKehadiran).toLocaleDateString("id-ID", {
                            weekday: "long",
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 sm:px-6 sm:py-6">
                        <span className="text-sm font-medium uppercase tracking-wide text-slate-500 sm:text-base lg:text-lg">
                          Waktu Pengambilan
                        </span>
                        <span className="text-lg font-medium text-slate-900 sm:text-xl lg:text-2xl">
                          {result.waktu} WIB
                        </span>
                      </div>
                    </div>

                    <p className="max-w-3xl text-center text-base text-slate-600 sm:text-lg lg:text-xl">
                      Harap simpan atau cetak nomor antrian ini dan tunggu panggilan sesuai urutan
                      pelayanan.
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-wrap items-center justify-center gap-4 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14 print:hidden">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handlePrint}
                    className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-8 sm:text-xl"
                  >
                    <Printer className="h-6 w-6 sm:h-7 sm:w-7" />
                    Cetak Antrian
                  </Button>

                  <Button
                    size="lg"
                    onClick={() => goToStep(7)}
                    className="h-14 gap-2 px-6 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-8 sm:text-xl"
                  >
                    Selesai
                    <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7" />
                  </Button>
                </CardContent>
              </Card>
            </section>
          )}

          {/* STEP 7 - RATING & SARAN */}
          {step === 7 && (
            <section className="flex flex-1 flex-col items-center justify-center gap-8">
              <Card className="w-full max-w-4xl border-slate-200 bg-white shadow-lg">
                <CardHeader className="flex flex-col items-center gap-6 px-6 py-10 text-center sm:px-10 sm:py-12 lg:px-12 lg:py-14">
                  {ratingSubmitted ? (
                    <>
                      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 shadow-sm sm:h-28 sm:w-28 lg:h-32 lg:w-32">
                        <CheckCircle2 className="h-14 w-14 text-emerald-600 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
                      </div>
                      <div className="flex flex-col items-center gap-3">
                        <CardDescription className="text-lg uppercase tracking-[0.2em] text-emerald-700 sm:text-xl">
                          Terima Kasih
                        </CardDescription>
                        <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
                          Penilaian Anda Telah Kami Terima
                        </CardTitle>
                        <p className="max-w-2xl text-lg text-slate-600 sm:text-xl">
                          Masukan Anda sangat berarti bagi peningkatan kualitas layanan kami.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col items-center gap-4">
                        <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                          Rating & Saran
                        </CardDescription>
                        <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
                          Beri Penilaian Layanan
                        </CardTitle>
                        <p className="max-w-2xl text-lg text-slate-600 sm:text-xl">
                          Bagaimana pengalaman Anda dalam mengambil nomor antrian hari ini?
                        </p>
                      </div>

                      <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-8 py-8 sm:px-10 sm:py-10">
                        <span className="text-lg font-medium text-slate-900 sm:text-xl">
                          Klik Bintang untuk Memberi Rating
                        </span>
                        <div className="flex items-center gap-3">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const isFilled = star <= (hoveredRating || rating)
                            return (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHoveredRating(star)}
                                onMouseLeave={() => setHoveredRating(0)}
                                className="transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-full p-1"
                                aria-label={`Beri rating ${star} bintang`}
                              >
                                <Star
                                  className={`h-12 w-12 transition-colors duration-150 sm:h-14 sm:w-14 lg:h-16 lg:w-16 ${
                                    isFilled
                                      ? "fill-amber-400 text-amber-400"
                                      : "fill-slate-200 text-slate-200"
                                  }`}
                                />
                              </button>
                            )
                          })}
                        </div>
                        <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                          {rating > 0 ? `${rating} dari 5 bintang` : "Belum ada rating dipilih"}
                        </span>
                      </div>

                      <div className="flex w-full max-w-2xl flex-col gap-3 text-left">
                        <Label htmlFor="saran" className="text-lg font-medium text-slate-900 sm:text-xl">
                          Saran & Masukan
                        </Label>
                        <Textarea
                          id="saran"
                          value={saran}
                          onChange={(e) => setSaran(e.target.value)}
                          placeholder="Tuliskan saran atau masukan Anda untuk peningkatan layanan..."
                          className="min-h-32 text-base shadow-sm sm:min-h-36 sm:text-lg"
                        />
                        <span className="text-sm text-slate-500 sm:text-base">
                          Opsional — saran dan masukan Anda bersifat rahasia dan hanya digunakan untuk perbaikan layanan
                        </span>
                      </div>

                      <Button
                        size="lg"
                        onClick={() => setRatingSubmitted(true)}
                        disabled={rating === 0}
                        className="h-14 gap-2 px-8 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-50 sm:h-16 sm:px-10 sm:text-xl"
                      >
                        Kirim Penilaian
                        <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7" />
                      </Button>
                    </>
                  )}
                </CardHeader>

                {ratingSubmitted && (
                  <CardContent className="flex flex-wrap items-center justify-center gap-4 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14">
                    <Button
                      size="lg"
                      onClick={handleBuatBaru}
                      className="h-14 gap-2 px-8 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-10 sm:text-xl"
                    >
                      Ambil Antrian Baru
                    </Button>
                  </CardContent>
                )}
              </Card>
            </section>
          )}
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 print:hidden">
          <div className="text-base text-slate-600 sm:text-lg">
            Sistem Antrian Terpadu • Sentuh untuk memilih
          </div>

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
            {step < 7 && step !== 6 && step !== 1 && step !== 2 && step !== 3 && (
              <Button
                size="lg"
                onClick={handleNext}
                disabled={!canNext}
                className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
              >
                {step === 5 ? "Dapatkan Nomor Antrian" : "Lanjut"}
                <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </Button>
            )}
          </div>
        </footer>

        {/* Modal konfirmasi sebelum mengambil nomor antrian */}
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent className="sm:max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl sm:text-2xl">
                Apakah data yang Anda isi sudah benar?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-base sm:text-lg">
                Periksa kembali pilihan OPD, jenis layanan, layanan, dan isian formulir Anda.
                Jika sudah benar, nomor antrian akan diterbitkan.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {selectedOPD && selectedJenis && selectedLayanan && (
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm sm:text-base">
                <span className="font-medium text-slate-900">
                  {selectedOPD.nama} • {selectedJenis.nama} • {selectedLayanan.nama}
                </span>
                <span className="text-slate-700">
                  {formData.nama} • {formData.jenisKelamin === "laki-laki" ? "Laki-laki" : "Perempuan"} •{" "}
                  {formData.noTelp}
                </span>
              </div>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel
                className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
                onClick={() => goToStep(4)}
              >
                Perbaiki Data
              </AlertDialogCancel>
              <AlertDialogAction
                className="h-12 gap-2 px-5 text-base font-medium sm:h-14 sm:px-6 sm:text-lg"
                onClick={() => {
                  setConfirmOpen(false)
                  handleConfirmAntrian()
                }}
              >
                Sudah Benar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
