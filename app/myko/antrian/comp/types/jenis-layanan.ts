export interface JenisLayananFindall {
    id: string;
    jenisLayanan: string;
    kodeGerai: string;
    namaIpp: string;
    kuota: number;
    jadwal: JadwalLayanan[];
    status: "aktif" | "nonaktif" | string;
    kuotaTerpakai: number;
    sisaKuota: number;
}

export interface JadwalLayanan {
    hari: string; // Bisa diperketat jika mau, misal: "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu" | "Minggu"
    jamBuka: string; // Format "HH:mm", misal "08:00"
    jamTutup: string; // Format "HH:mm", misal "15:00"
}