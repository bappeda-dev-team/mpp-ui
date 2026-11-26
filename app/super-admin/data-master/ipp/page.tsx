import { getIpps } from '@/services/ipp.service';
import IppView from './_components/ipp-view';

export default async function MasterIppPage() {
  const ipps = await getIpps();

  return <IppView initialIpps={ipps} />;
}
