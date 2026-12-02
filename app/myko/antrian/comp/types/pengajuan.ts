import { LayananFindall } from "./layanan";

export interface Pengajuan {
    pemohon: DataDiri;
    tanggal_kunjungan: string;
    layanan_ids: string[];
}

export interface DataDiri {
    nama: string;
    alamat: string;
    email: string;
    nik: string;
    jenis_kelamin: string;
    tempat_lahir: string;
    tanggal_lahir: string;
    nomor_telepon: string;
}

export interface PengajuanResponse {
    id: string;
    pemohon: DataDiri;
    tanggalKunjungan: string;
    layanan: LayananFindall[];
    status: "booked" | string;
    nomorAntrean: string;
    createdAt: string;
    manualCode: string;
    barcodeToken: string;
    barcodeFormat: "CODE_128" | string;
}