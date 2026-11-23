export type JadwalLayanan = {
  hari: string;
  jamBuka: string;
  jamTutup: string;
};

export type PersyaratanLayanan = {
  permohonanBaru: string[];
  perpanjanganIzin: string[];
};

export type StandarPelayanan = {
  biaya: string;
  tataCara: string[];
  produkLayanan: string;
  waktuPenyelesaian: string;
  pengelolaanPengaduan: string;
};

export type LayananByJenis = {
  kodeIpp: string;
  ipp: string;
  singkatan: string;
  logoImg: string | null;
  kodeGerai: string;
  statusJenis: string;
  layanan: string;
  deskripsi: string;
  estimasiDurasi: number;
  isAktif: boolean;
  persyaratan: PersyaratanLayanan;
  jadwal: JadwalLayanan[];
  standarPelayanan: StandarPelayanan;
};

export type JenisLayananByIpp = {
  id: string;
  jenisLayanan: string;
  kodeGerai: string;
  namaIpp: string;
  kuota: number;
  jadwal: JadwalLayanan[];
  status: string;
  kuotaTerpakai: number;
  sisaKuota: number;
};

export type PengajuanVerifikasi = {
  id: string;
  status: string;
  layanan?: string;
  jenisLayanan?: string;
  ipp?: string;
  kodeIpp?: string;
  [key: string]: unknown;
};

type ApiResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
};

function authorizationHeader(accessToken: string, tokenType?: string) {
  return `${tokenType ?? 'Bearer'} ${accessToken}`;
}

export async function getLayananByJenisId(
  jenisId: string,
  accessToken: string | undefined,
  tokenType?: string,
): Promise<LayananByJenis[]> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!jenisId) {
    throw new Error('ID jenis layanan wajib diisi.');
  }

  if (!accessToken) {
    throw new Error('Token akses diperlukan untuk mengambil layanan.');
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/jenis-layanan/${jenisId}/layanan`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: authorizationHeader(accessToken, tokenType),
        },
        cache: 'no-store',
      },
    );

    const result = (await response.json().catch(() => null)) as
      | ApiResponse<LayananByJenis[]>
      | null;

    if (!response.ok || !result?.success || !Array.isArray(result.data)) {
      throw new Error(
        result?.message || `Gagal mengambil layanan: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal mengambil layanan berdasarkan jenis layanan.', error);
    throw error;
  }
}

export async function getJenisLayananByKodeIpp(
  kodeIpp: string,
  tanggal: string,
): Promise<JenisLayananByIpp[]> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!kodeIpp || !tanggal) {
    throw new Error('Kode IPP dan tanggal wajib diisi.');
  }

  try {
    const params = new URLSearchParams({ tanggal });
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/ipp/${kodeIpp}/jenis-layanan?${params}`,
      { cache: 'no-store' },
    );

    const result = (await response.json().catch(() => null)) as
      | ApiResponse<JenisLayananByIpp[]>
      | null;

    if (!response.ok || !result?.success || !Array.isArray(result.data)) {
      throw new Error(
        result?.message || `Gagal mengambil jenis layanan: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal mengambil jenis layanan berdasarkan IPP.', error);
    throw error;
  }
}

export async function getPengajuanVerifikasi(
  status: string,
  accessToken: string | undefined,
  tokenType?: string,
): Promise<PengajuanVerifikasi[]> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!status) {
    throw new Error('Status pengajuan verifikasi wajib diisi.');
  }

  if (!accessToken) {
    throw new Error('Token akses diperlukan untuk mengambil pengajuan verifikasi.');
  }

  try {
    const params = new URLSearchParams({ status });
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/admin/pengajuan/verifikasi?${params}`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: authorizationHeader(accessToken, tokenType),
        },
        cache: 'no-store',
      },
    );

    const result = (await response.json().catch(() => null)) as
      | ApiResponse<PengajuanVerifikasi[]>
      | null;

    if (!response.ok || !result?.success || !Array.isArray(result.data)) {
      throw new Error(
        result?.message ||
          `Gagal mengambil pengajuan verifikasi: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal mengambil pengajuan verifikasi.', error);
    throw error;
  }
}
