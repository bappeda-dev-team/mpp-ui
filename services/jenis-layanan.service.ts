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

export type CreateRequestJenisLayanan = {
  kodeIpp: string;
  jenisLayanan: string;
  kuota: number;
  jadwal: JadwalLayanan[];
};

export type CreateResponseJenisLayanan = {
  id: string;
  jenisLayanan: string;
  kodeGerai: string;
  namaIpp: string;
  kuota: number;
  jadwal: JadwalLayanan[];
  status: string;
};

export type CreateRequestLayanan = {
  jenisId: string;
  layanan: string;
  deskripsi: string;
  estimasiDurasi: number;
  persyaratan: PersyaratanLayanan;
  standarPelayanan: StandarPelayanan;
};

export type CreateResponseLayanan = CreateRequestLayanan & {
  id: string;
  isAktif: boolean;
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
  accessToken?: string,
  tokenType?: string,
): Promise<JenisLayananByIpp[]> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!kodeIpp || !tanggal) {
    throw new Error('Kode IPP dan tanggal wajib diisi.');
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  try {
    const params = new URLSearchParams({ tanggal });
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/ipp/${kodeIpp}/jenis-layanan?${params}`,
      { headers, cache: 'no-store' },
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

export async function createJenisLayanan(
  input: CreateRequestJenisLayanan,
  accessToken?: string,
  tokenType?: string,
): Promise<CreateResponseJenisLayanan> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const kodeIpp = input.kodeIpp.trim();
  const jenisLayanan = input.jenisLayanan.trim().replace(/\s+/g, ' ');
  const jadwal = input.jadwal.map((item) => ({
    hari: item.hari.trim(),
    jamBuka: item.jamBuka.trim(),
    jamTutup: item.jamTutup.trim(),
  }));

  if (!kodeIpp || !jenisLayanan) {
    throw new Error('Kode IPP dan nama jenis layanan wajib diisi.');
  }

  if (!Number.isInteger(input.kuota) || input.kuota < 1) {
    throw new Error('Kuota minimal 1.');
  }

  if (jadwal.length === 0) {
    throw new Error('Minimal satu jadwal layanan.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/jenis-layanan`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          kode_ipp: kodeIpp,
          jenis_layanan: jenisLayanan,
          kuota: input.kuota,
          jadwal: jadwal.map((item) => ({
            hari: item.hari,
            jam_buka: item.jamBuka,
            jam_tutup: item.jamTutup,
          })),
        }),
        cache: 'no-store',
      },
    );

    const result = (await response.json().catch(() => null)) as
      | ApiResponse<CreateResponseJenisLayanan>
      | null;

    if (!response.ok || !result?.success || !result.data) {
      throw new Error(
        result?.message ||
          `Gagal menambahkan jenis layanan: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal menambahkan jenis layanan.', error);
    throw error;
  }
}

export async function createLayanan(
  input: CreateRequestLayanan,
  accessToken?: string,
  tokenType?: string,
): Promise<CreateResponseLayanan> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const jenisId = input.jenisId.trim();
  const layanan = input.layanan.trim().replace(/\s+/g, ' ');
  const deskripsi = input.deskripsi.trim();

  if (!jenisId || !layanan) {
    throw new Error('ID jenis layanan dan nama layanan wajib diisi.');
  }

  if (!Number.isInteger(input.estimasiDurasi) || input.estimasiDurasi < 1) {
    throw new Error('Estimasi durasi minimal 1 menit.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/layanan`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          jenis_id: jenisId,
          layanan,
          deskripsi,
          estimasi_durasi: input.estimasiDurasi,
          persyaratan: {
            permohonan_baru: input.persyaratan.permohonanBaru,
            perpanjangan_izin: input.persyaratan.perpanjanganIzin,
          },
          standar_pelayanan: {
            tata_cara: input.standarPelayanan.tataCara,
            waktu_penyelesaian: input.standarPelayanan.waktuPenyelesaian,
            biaya: input.standarPelayanan.biaya,
            produk_layanan: input.standarPelayanan.produkLayanan,
            pengelolaan_pengaduan:
              input.standarPelayanan.pengelolaanPengaduan,
          },
        }),
        cache: 'no-store',
      },
    );

    const result = (await response.json().catch(() => null)) as
      | ApiResponse<CreateResponseLayanan>
      | null;

    if (!response.ok || !result?.success || !result.data) {
      throw new Error(
        result?.message || `Gagal menambahkan layanan: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal menambahkan layanan.', error);
    throw error;
  }
}

export type SubmitResponseJenisLayanan = {
  id: string;
  jenisId: string;
  revision: number;
  status: string;
  submittedAt: string;
};

export async function submitJenisLayanan(
  jenisId: string,
  accessToken?: string,
  tokenType?: string,
): Promise<SubmitResponseJenisLayanan> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const id = jenisId.trim();

  if (!id) {
    throw new Error('ID jenis layanan wajib diisi.');
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/jenis-layanan/${id}/submit`,
      {
        method: 'POST',
        headers,
        cache: 'no-store',
      },
    );

    const result = (await response.json().catch(() => null)) as
      | ApiResponse<SubmitResponseJenisLayanan>
      | null;

    if (!response.ok || !result?.success || !result.data) {
      throw new Error(
        result?.message || `Gagal mengajukan layanan: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal mengajukan layanan.', error);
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
