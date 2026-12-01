import { getServerToken } from '@/lib/server-token';
import { getIpps } from '@/services/ipp.service';
import { getOperators } from '@/services/pegawai.service';
import PegawaiView from './pegawai-view';

export default async function MasterPegawaiPage() {
  const token = await getServerToken();
  const [pegawai, ipps] = await Promise.all([getOperators(), getIpps()]);
  const kodeIpp = token?.kodeIpp;
  const namaIpp = ipps.find((ipp) => ipp.kodeIpp === kodeIpp)?.ipp;

  return <PegawaiView pegawai={pegawai} namaIpp={namaIpp ?? kodeIpp ?? 'IPP Anda'} />;
}
