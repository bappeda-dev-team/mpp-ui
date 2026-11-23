export type Ipp = {
  id: string;
  kodeIpp: string;
  kodeGerai: string;
  ipp: string;
  singkatan: string;
  logoImg: string | null;
};

export type CreateIppInput = {
  kodeIpp: string;
  ipp: string;
  singkatan: string;
  kodeGerai: string;
};

export type CheckIppAvailabilityInput = {
  kodeIpp: string;
  jenisId: string;
  tanggal: string;
};

export type IppAvailability = {
  ipp: string;
  hari: string;
  tanggal: string;
  available: boolean;
  jenisLayanan: string;
};

type IppListResponse = {
  statusCode: number;
  success: boolean;
  message: string;
  data: Ipp[];
};

type IppResponse = Omit<IppListResponse, 'data'> & { data: Ipp };

type IppAvailabilityResponse = Omit<IppListResponse, 'data'> & {
  data: IppAvailability;
};

export async function getIpps(): Promise<Ipp[]> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/ipp`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Gagal mengambil data IPP: ${response.status}.`);
    }

    const result = (await response.json()) as IppListResponse;

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error(result.message || 'Respons data IPP tidak valid.');
    }

    return result.data;
  } catch (error) {
    console.error('Gagal mengambil data IPP.', error);
    throw error;
  }
}

export async function createIpp(input: CreateIppInput): Promise<Ipp> {
  const baseUrl = process.env.MPP_API_BASE_URL;
  const kodeIpp = input.kodeIpp.trim();
  const ipp = input.ipp.trim().replace(/\s+/g, ' ');
  const singkatan = input.singkatan.trim();
  const kodeGerai = input.kodeGerai.trim();

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!kodeIpp || !ipp || !singkatan || !kodeGerai) {
    throw new Error('Kode IPP, nama IPP, singkatan, dan kode gerai wajib diisi.');
  }

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/ipp`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        kode_ipp: kodeIpp,
        ipp,
        singkatan,
        kode_gerai: kodeGerai,
      }),
      cache: 'no-store',
    });

    const result = (await response.json().catch(() => null)) as
      | IppResponse
      | null;

    if (!response.ok || !result?.success || !result.data) {
      throw new Error(
        result?.message || `Gagal menambahkan IPP: ${response.status}.`,
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal menambahkan IPP.', error);
    throw error;
  }
}

export async function checkIppAvailability(
  input: CheckIppAvailabilityInput,
): Promise<IppAvailability> {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  if (!input.kodeIpp || !input.jenisId || !input.tanggal) {
    throw new Error('Kode IPP, jenis layanan, dan tanggal wajib diisi.');
  }

  try {
    const params = new URLSearchParams({
      kode_ipp: input.kodeIpp,
      jenis_id: input.jenisId,
      tanggal: input.tanggal,
    });
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/api/v1/jadwal/available?${params}`,
      { cache: 'no-store' },
    );

    if (!response.ok) {
      throw new Error(`Gagal memeriksa ketersediaan IPP: ${response.status}.`);
    }

    const result = (await response.json()) as IppAvailabilityResponse;

    if (!result.success || !result.data) {
      throw new Error(
        result.message || 'Respons ketersediaan IPP tidak valid.',
      );
    }

    return result.data;
  } catch (error) {
    console.error('Gagal memeriksa ketersediaan IPP.', error);
    throw error;
  }
}
