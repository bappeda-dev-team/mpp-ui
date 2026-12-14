import type { Metadata } from 'next';
import StandarProsedurView from './standar-prosedur-view';

export const metadata: Metadata = {
  title: 'Data Kesesuaian Standar Operasional Prosedur',
};

export default function StandarProsedurPage() {
  return <StandarProsedurView />;
}
