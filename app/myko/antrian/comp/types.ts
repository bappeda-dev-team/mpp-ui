export type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type OPD = {
  id: string
  kode: string
  nama: string
  deskripsi?: string
}

export type JenisLayanan = {
  id: string
  kode: string
  nama: string
  opdId: string
  jamBuka?: string
  jamTutup?: string
}

export type Layanan = {
  id: string
  kode: string
  nama: string
  jenisLayananId: string
  opdId: string
  estimasiMenit?: number
}

export type FormData = {
  nama: string
  alamat: string
  tempatLahir: string
  tanggalLahir: string
  tanggalKehadiran: string
  email: string
  noTelp: string
  jenisKelamin: "laki-laki" | "perempuan" | ""
}

export type UserAccount = {
  nama: string
  alamat: string
  tempatLahir: string
  tanggalLahir: string
  email: string
  noTelp: string
  jenisKelamin: "laki-laki" | "perempuan"
}

export type PilihanLayanan = {
  id: string
  opd: OPD
  jenisLayanan: JenisLayanan
  layanan: Layanan
}

export type AntrianResult = {
  visitCode: string
  nomorAntrian: string
  kodeAntrian: string
  opd: OPD
  jenisLayanan: JenisLayanan
  layanan: Layanan
  tanggal: string
  waktu: string
  formData: FormData
}
