import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import { getIpps } from '@/services/ipp.service';
import { getLokets } from '@/services/loket.service';
import RegistrasiLoketView from './registrasi-loket-view';

async function getAccountGerai() {
  const token = await getServerToken();
  const kodeIpp =
    token?.kodeIpp ||
    (await getProfile(token?.accessToken, token?.tokenType))?.kodeIpp;
  if (!kodeIpp) return undefined;

  const ipps = await getIpps().catch(() => []);
  const ipp = ipps.find((item) => item.kodeIpp === kodeIpp);
  if (!ipp?.kodeGerai) return undefined;
  return { kodeGerai: ipp.kodeGerai, namaIpp: ipp.ipp };
}

export default async function RegistrasiLoketPage() {
  const [result, gerai] = await Promise.all([
    getLokets().then(
      (lokets) => ({ lokets }),
      (error: unknown) => ({
        lokets: [],
        loadError:
          error instanceof Error ? error.message : 'Gagal memuat daftar loket.',
      }),
    ),
    getAccountGerai(),
  ]);

  return <RegistrasiLoketView {...result} gerai={gerai} />;
}
