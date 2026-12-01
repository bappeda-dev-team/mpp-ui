export interface LayananFindall {
    id: string;
    kodeIpp: string;
    ipp: string;
    singkatan: string;
    logoImg: string;
    kodeGerai: string;
    statusJenis: "aktif" | "nonaktif" | string;
    layanan: string;
    deskripsi: string;
    estimasiDurasi: number; // Dalam satuan menit
    isAktif: boolean;
    persyaratan: PersyaratanLayanan;
    jadwal: JadwalLayanan[];
    standarPelayanan: StandarPelayanan;
}

export interface PersyaratanLayanan {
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
