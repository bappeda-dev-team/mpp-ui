export const DATA_OPD = [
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

export const DATA_JENIS_LAYANAN = [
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

export const DATA_LAYANAN = [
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
