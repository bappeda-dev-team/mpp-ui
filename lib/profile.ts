const baseUrl =
  process.env.MPP_API_BASE_URL ?? 'https://layananmpp-be-png.zeabur.app';

export type Profile = {
  id: string;
  nama: string;
  role: string;
  kodeIpp: string | null;
};

export async function getProfile(
  accessToken: string | undefined,
  tokenType?: string,
): Promise<Profile | null> {
  if (!accessToken) return null;

  try {
    const response = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: {
        Accept: 'application/json',
        Authorization: `${tokenType ?? 'Bearer'} ${accessToken}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) return null;

    const body = await response.json().catch(() => null);
    const data = body?.data;

    if (!body?.success || !data?.id) return null;

    return {
      id: data.id,
      nama: data.nama ?? '',
      role: data.role ?? '',
      kodeIpp: data.kodeIpp ?? null,
    };
  } catch {
    return null;
  }
}
