export interface ApiResponse<T> {
    statusCode: number;
    success: boolean;
    message: string;
    data: T;
}

export type PengunjungStep = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type JenisKelamin = "laki-laki" | "perempuan" | ""

export interface Pengunjung {
    id: string;
    visitCode: string;
    nik: string;
    nama: string;
    alamat: string;
    tempatLahir: string;
    tanggalLahir: string;
    tanggalKehadiran: string;
    email: string;
    noTelp: string;
    jenisKelamin: JenisKelamin;
    step?: PengunjungStep;
    rating?: number;
    saran?: string;
    createdAt?: string;
    updatedAt?: string;
}

export type CreatePengunjungInput = Omit<
    Pengunjung,
    "id" | "createdAt" | "updatedAt"
>;

export type UpdatePengunjungInput = Partial<CreatePengunjungInput>;
