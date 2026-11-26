export type Captcha = {
  captchaId: string;
  image: string;
  expiresAt?: string;
};

export type LoginInput = {
  email: string;
  password: string;
  captchaId: string;
  captchaAnswer: string;
};

export type AuthUser = {
  id: string;
  nama?: string | null;
  role?: string;
  kodeIpp?: string | null;
};

export type LoginResult = {
  accessToken: string;
  tokenType?: string;
  expiresAt?: string;
  user: AuthUser;
  loketId?: string | null;
  nomorLoket?: string | null;
  jamMasuk?: string | null;
};

type CaptchaResponse = {
  statusCode: number;
  success: boolean;
  message: string;
  data: Captcha;
};

type LoginData = {
  accessToken?: string;
  tokenType?: string;
  expiresAt?: string;
  user?: {
    id?: string;
    nama?: string;
    role?: string;
    kodeIpp?: string | null;
  };
  loketId?: string | null;
  nomorLoket?: string | null;
  jamMasuk?: string | null;
  retryAfterSeconds?: number;
};

type LoginResponse = {
  statusCode?: number;
  success?: boolean;
  message?: string;
  data?: LoginData;
};

function baseUrlOrThrow() {
  const baseUrl = process.env.MPP_API_BASE_URL;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  return baseUrl.replace(/\/$/, '');
}

function basicAuthHeader(required = false) {
  const username = process.env.MPP_API_BASIC_USERNAME;
  const password = process.env.MPP_API_BASIC_PASSWORD;

  if (!username || !password) {
    if (required) {
      throw new Error('Konfigurasi captcha belum lengkap.');
    }
    return undefined;
  }

  return `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
}

export async function getCaptcha(): Promise<Captcha> {
  const baseUrl = baseUrlOrThrow();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  const authorization = basicAuthHeader(true);
  if (authorization) headers.Authorization = authorization;

  try {
    const response = await fetch(`${baseUrl}/api/v1/auth/captcha`, {
      headers,
      cache: 'no-store',
    });

    const result = (await response.json().catch(() => null)) as
      | CaptchaResponse
      | null;

    if (
      !response.ok ||
      !result?.success ||
      !result.data?.image ||
      !result.data?.captchaId
    ) {
      throw new Error(result?.message || 'Captcha tidak tersedia.');
    }

    return {
      captchaId: result.data.captchaId,
      image: result.data.image,
      expiresAt: result.data.expiresAt,
    };
  } catch (error) {
    console.error('Gagal mengambil captcha.', error);
    throw error;
  }
}

export async function loginUser(
  input: LoginInput,
): Promise<LoginResult | null> {
  const baseUrl = baseUrlOrThrow();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  const authorization = basicAuthHeader();
  if (authorization) headers.Authorization = authorization;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: input.email,
        password: input.password,
        captcha_id: input.captchaId,
        captcha_answer: input.captchaAnswer,
      }),
      cache: 'no-store',
    });
  } catch {
    throw new Error('Tidak dapat menghubungi layanan autentikasi.');
  }

  const body = (await response.json().catch(() => null)) as LoginResponse | null;
  const data = body?.data;

  if (response.status === 429) {
    const message =
      body?.message ??
      'Terlalu banyak percobaan login. Silakan coba lagi nanti.';
    throw new Error(`RATE_LIMIT:${message}`);
  }

  if (!response.ok || !body?.success || !data?.accessToken || !data.user?.id) {
    return null;
  }

  return {
    accessToken: data.accessToken,
    tokenType: data.tokenType,
    expiresAt: data.expiresAt,
    user: {
      id: data.user.id,
      nama: data.user.nama ?? null,
      role: data.user.role,
      kodeIpp: data.user.kodeIpp ?? null,
    },
    loketId: data.loketId ?? null,
    nomorLoket: data.nomorLoket ?? null,
    jamMasuk: data.jamMasuk ?? null,
  };
}

export async function logoutUser(
  accessToken: string | undefined,
  tokenType?: string,
): Promise<void> {
  if (!accessToken) return;

  const baseUrl = baseUrlOrThrow();

  try {
    await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `${tokenType ?? 'Bearer'} ${accessToken}`,
      },
      cache: 'no-store',
    });
  } catch (error) {
    console.error('Gagal melakukan logout.', error);
  }
}
