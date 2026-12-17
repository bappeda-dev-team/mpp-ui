export interface LayananFindall {
  id: string;
  kodeIpp: string;
  ipp: string;
  singkatan: string;
  logoImg: string;
  kodeGerai: string;
  statusJenis: string;
  jenisLayanan?: string;
  jenisLayananId?: string;
  layanan: string;
  deskripsi: string;
  estimasiDurasi?: string | number; // Angka lama menggunakan satuan menit
  isAktif: boolean;
  persyaratan: PersyaratanLayanan;
  jadwal: JadwalLayanan[];
  standarPelayanan: StandarPelayanan;
}

export interface PersyaratanLayanan {
  uraian?: string;
  permohonanBaru: string[];
  perpanjanganIzin: string[];
}

export interface JadwalLayanan {
  hari: string;
  jamBuka: string; // Format "HH:mm", misal "08:00"
  jamTutup: string; // Format "HH:mm", misal "15:00"
}

export interface StandarPelayanan {
  biaya: string;
  tataCara: string[];
  produkLayanan: string;
  waktuPenyelesaian: string;
  pengelolaanPengaduan: string;
}
