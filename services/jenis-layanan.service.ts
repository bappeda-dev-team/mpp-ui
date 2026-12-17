import type { ApiResponse } from '@/types/api-response.type';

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
  id: string;
  kodeIpp: string;
  ipp: string;
  singkatan: string;
  logoImg: string | null;
  kodeGerai: string;
  statusJenis: string;
  layanan: string;
  deskripsi: string;
  estimasiDurasi: string | number;
  isAktif: boolean;
  persyaratan: PersyaratanLayanan;
  jadwal: JadwalLayanan[];
  standarPelayanan: StandarPelayanan;
};

export type JenisLayananByIpp = {
  id: string;
  kodeIpp?: string;
  jenisLayanan: string;
  kodeGerai: string;
  namaIpp: string;
  kuota: number;
  jadwal: JadwalLayanan[];
  status: string;
  statusVerifikasi?: string;
  kuotaTerpakai: number;
  sisaKuota: number;
};

export type CreateRequestJenisLayanan = {
  kodeIpp: string;
  jenisLayanan: string;
  kuota: number;
  jadwal: JadwalLayanan[];
};

export type UpdateRequestJenisLayanan = CreateRequestJenisLayanan & {
  kodeGerai: string;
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
  estimasiDurasi: string;
  persyaratan: PersyaratanLayanan;
  standarPelayanan: StandarPelayanan;
};

export type UpdateRequestLayanan = CreateRequestLayanan & {
  isAktif: boolean;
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
  namaIpp?: string;
  jenisLayananId?: string;
  kuotaHarian?: number;
  revision?: number;
  submittedAt?: string;
  statusVerifikasi?: string;
  [key: string]: unknown;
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

    const result = (await response.json().catch(() => null)) as ApiResponse<
      (Omit<LayananByJenis, 'persyaratan' | 'standarPelayanan'> & {
        persyaratan?: Partial<PersyaratanLayanan> & { uraian?: string };
        standarPelayanan?: Partial<StandarPelayanan>;
      })[]
    > | null;

    if (!response.ok || !result?.success || !Array.isArray(result.data)) {
      throw new Error(
        result?.message || `Gagal mengambil layanan: ${response.status}.`,
      );
    }

    return result.data.map((layanan) => {
      const { persyaratan, standarPelayanan } = layanan;
      return {
        ...layanan,
        persyaratan: {
          permohonanBaru: persyaratan?.uraian
            ? [persyaratan.uraian]
            : (persyaratan?.permohonanBaru ?? []),
          perpanjanganIzin: persyaratan?.perpanjanganIzin ?? [],
        },
        standarPelayanan: {
          tataCara: standarPelayanan?.tataCara ?? [],
          waktuPenyelesaian: standarPelayanan?.waktuPenyelesaian ?? '',
          biaya: standarPelayanan?.biaya ?? '',
          produkLayanan: standarPelayanan?.produkLayanan ?? '',
          pengelolaanPengaduan: standarPelayanan?.pengelolaanPengaduan ?? '',
        },
      };
    });
  } catch (error) {
    console.error('Gagal mengambil layanan berdasarkan jenis layanan.', error);
    throw error;
  }
}

export async function getJenisLayananByKodeIpp(
  kodeIpp: string,
  accessToken?: string,
  tokenType?: string,
): Promise<JenisLayananByIpp[]> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!kodeIpp) {
    throw new Error('Kode IPP wajib diisi.');
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/ipp/${kodeIpp}/jenis-layanan`,
      { headers, cache: 'no-store' },
    );

    const result = (await response.json().catch(() => null)) as ApiResponse<
      JenisLayananByIpp[]
    > | null;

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

    const result = (await response
      .json()
      .catch(() => null)) as ApiResponse<CreateResponseJenisLayanan> | null;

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

export async function updateJenisLayanan(
  jenisId: string,
  input: UpdateRequestJenisLayanan,
  accessToken?: string,
  tokenType?: string,
): Promise<CreateResponseJenisLayanan> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const id = jenisId.trim();
  const kodeIpp = input.kodeIpp.trim();
  const kodeGerai = input.kodeGerai.trim();
  const jenisLayanan = input.jenisLayanan.trim().replace(/\s+/g, ' ');
  const jadwal = input.jadwal.map((item) => ({
    hari: item.hari.trim(),
    jamBuka: item.jamBuka.trim(),
    jamTutup: item.jamTutup.trim(),
  }));

  if (!id) throw new Error('ID jenis layanan wajib diisi.');
  if (!kodeIpp || !kodeGerai || !jenisLayanan) {
    throw new Error('Kode IPP, kode gerai, dan nama jenis layanan wajib diisi.');
  }
  if (!Number.isInteger(input.kuota) || input.kuota < 1) {
    throw new Error('Kuota minimal 1.');
  }
  if (jadwal.length === 0) throw new Error('Minimal satu jadwal layanan.');

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/jenis-layanan/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          kode_ipp: kodeIpp,
          kode_gerai: kodeGerai,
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

    const result = (await response.json().catch(() => null)) as ApiResponse<CreateResponseJenisLayanan> | null;
    if (!response.ok || !result?.success || !result.data) {
      throw new Error(result?.message || `Gagal mengubah jenis layanan: ${response.status}.`);
    }
    return result.data;
  } catch (error) {
    console.error('Gagal mengubah jenis layanan.', error);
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

  if (typeof input.estimasiDurasi !== 'string' || !input.estimasiDurasi.trim()) {
    throw new Error('Estimasi durasi wajib diisi.');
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
            pengelolaan_pengaduan: input.standarPelayanan.pengelolaanPengaduan,
          },
        }),
        cache: 'no-store',
      },
    );

    const result = (await response
      .json()
      .catch(() => null)) as ApiResponse<CreateResponseLayanan> | null;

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

export async function updateLayanan(
  layananId: string,
  input: UpdateRequestLayanan,
  accessToken?: string,
  tokenType?: string,
): Promise<CreateResponseLayanan> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');

  const id = layananId.trim();
  const jenisId = input.jenisId.trim();
  const layanan = input.layanan.trim().replace(/\s+/g, ' ');
  const deskripsi = input.deskripsi.trim();

  if (!id || !jenisId || !layanan) {
    throw new Error('ID layanan, ID jenis layanan, dan nama layanan wajib diisi.');
  }
  if (typeof input.estimasiDurasi !== 'string' || !input.estimasiDurasi.trim()) {
    throw new Error('Estimasi durasi wajib diisi.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  const { persyaratan, standarPelayanan } = input;

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/layanan/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          jenis_id: jenisId,
          layanan,
          deskripsi,
          estimasi_durasi: input.estimasiDurasi,
          persyaratan: {
            uraian: [
              ...persyaratan.permohonanBaru,
              ...persyaratan.perpanjanganIzin,
            ].join('\n'),
          },
          standar_pelayanan: {
            tata_cara: standarPelayanan.tataCara.length
              ? standarPelayanan.tataCara
              : undefined,
            waktu_penyelesaian: standarPelayanan.waktuPenyelesaian || undefined,
            biaya: standarPelayanan.biaya || undefined,
            produk_layanan: standarPelayanan.produkLayanan || undefined,
            pengelolaan_pengaduan: standarPelayanan.pengelolaanPengaduan || undefined,
          },
          is_aktif: input.isAktif,
        }),
        cache: 'no-store',
      },
    );

    const result = (await response.json().catch(() => null)) as ApiResponse<CreateResponseLayanan> | null;
    if (!response.ok || !result?.success || !result.data) {
      throw new Error(result?.message || `Gagal mengubah layanan: ${response.status}.`);
    }
    return result.data;
  } catch (error) {
    console.error('Gagal mengubah layanan.', error);
    throw error;
  }
}

export async function deleteLayanan(
  layananId: string,
  accessToken: string,
  tokenType?: string,
): Promise<void> {
  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');

  const id = layananId.trim();
  if (!id) throw new Error('ID layanan wajib diisi.');

  const response = await fetch(
    `${baseUrl.replace(/\/$/, '')}/api/v1/layanan/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        Authorization: authorizationHeader(accessToken, tokenType),
      },
      cache: 'no-store',
    },
  );
  const result = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || `Gagal menghapus layanan: ${response.status}.`);
  }
}

export type SubmitResponseJenisLayanan = {
  id: string;
  jenisId: string;
  revision: number;
  status: string;
  submittedAt: string;
};

export type VerifyJenisLayananResponse = {
  catatan: string;
  id: string;
  statusVerifikasi: string;
};

export async function verifyJenisLayanan(
  id: string,
  statusVerifikasi: string,
  catatan: string,
  accessToken?: string,
  tokenType?: string,
): Promise<VerifyJenisLayananResponse> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const normalizedId = id.trim();
  if (!normalizedId) {
    throw new Error('ID jenis layanan wajib diisi.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = authorizationHeader(accessToken, tokenType);
  }

  const response = await fetch(
    `${baseUrl.replace(/\/$/, '')}/api/v1/jenis-layanan/verifikasi`,
    {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        id: normalizedId,
        status_verifikasi: statusVerifikasi,
        catatan,
      }),
      cache: 'no-store',
    },
  );
  const result = (await response.json().catch(() => null)) as ApiResponse<
    VerifyJenisLayananResponse
  > | null;

  if (!response.ok || !result?.success || !result.data) {
    throw new Error(
      result?.message || `Gagal memverifikasi jenis layanan: ${response.status}.`,
    );
  }

  return result.data;
}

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

    const result = (await response
      .json()
      .catch(() => null)) as ApiResponse<SubmitResponseJenisLayanan> | null;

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
    throw new Error(
      'Token akses diperlukan untuk mengambil pengajuan verifikasi.',
    );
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

    const result = (await response.json().catch(() => null)) as ApiResponse<
      PengajuanVerifikasi[]
    > | null;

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
