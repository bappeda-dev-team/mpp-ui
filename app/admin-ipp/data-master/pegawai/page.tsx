import { redirect } from 'next/navigation';
import { getServerToken } from '@/lib/server-token';
import {
  accessNoticePath,
  workspaceAccessStatus,
} from '@/lib/workspace-access';
import { getIpps } from '@/services/ipp.service';
import { getOperators, PegawaiApiError } from '@/services/pegawai.service';
import PegawaiView from './pegawai-view';

export default async function MasterPegawaiPage() {
  const token = await getServerToken();
  const pagePath = '/admin-ipp/data-master/pegawai';
  const status = workspaceAccessStatus(token, 'admin_ipp');
  if (status) redirect(accessNoticePath(status, pagePath));

  const [pegawai, ipps] = await Promise.all([
    getOperators().catch((error: unknown) => {
      if (
        error instanceof PegawaiApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        redirect(accessNoticePath(error.status, pagePath));
      }
      throw error;
    }),
    getIpps(),
  ]);
  const kodeIpp = token?.kodeIpp;
  const namaIpp = ipps.find((ipp) => ipp.kodeIpp === kodeIpp)?.ipp;

  return (
    <PegawaiView pegawai={pegawai} namaIpp={namaIpp ?? kodeIpp ?? 'IPP Anda'} />
  );
}
