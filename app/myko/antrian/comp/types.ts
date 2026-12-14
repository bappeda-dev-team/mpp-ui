import { IppFindall } from "./types/ipp"
import { JenisLayananFindall } from "./types/jenis-layanan"
import { LayananFindall } from "./types/layanan"
import type { DataDiri } from "./types/pengajuan"

export type { DataDiri } from "./types/pengajuan"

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

export type DataAntrian = DataDiri & {
  tanggalKehadiran: string
}

export type UserAccount = {
  nik?: string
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
  opd: IppFindall
  jenisLayanan: JenisLayananFindall
  layanan: LayananFindall
}

export type AntrianResult = {
  visitCode: string
  nomorAntrian: string
  kodeAntrian: string
  opd: IppFindall
  jenisLayanan: JenisLayananFindall
  layanan: LayananFindall
  tanggal: string
  waktu: string
  formData: DataAntrian
}
