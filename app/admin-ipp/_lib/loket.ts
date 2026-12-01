type CounterStatus = 'Online' | 'Offline';

export type CounterRecord = {
  id: string;
  number: string;
  name: string;
  employeeId: string;
  operatorName: string;
  agency: string;
  status: CounterStatus;
};

export const initialCounters: CounterRecord[] = [
  {
    id: 'LKT-001',
    number: '01',
    name: 'Loket Dukcapil A',
    employeeId: 'PGW-003',
    operatorName: 'Sinta Rahma',
    agency: 'Disdukcapil',
    status: 'Online',
  },
  {
    id: 'LKT-002',
    number: '02',
    name: 'Loket Dukcapil B',
    employeeId: 'PGW-004',
    operatorName: 'Raka Aditya',
    agency: 'Disdukcapil',
    status: 'Online',
  },
  {
    id: 'LKT-003',
    number: '03',
    name: 'Loket Perizinan',
    employeeId: 'PGW-005',
    operatorName: 'Dewi Lestari',
    agency: 'DPMPTSP',
    status: 'Online',
  },
  {
    id: 'LKT-004',
    number: '04',
    name: 'Loket Pajak Daerah',
    employeeId: 'PGW-007',
    operatorName: 'Bagus Wicaksono',
    agency: 'Bapenda',
    status: 'Offline',
  },
  {
    id: 'LKT-005',
    number: '05',
    name: 'Loket Kesehatan',
    employeeId: 'PGW-006',
    operatorName: 'Maya Putri',
    agency: 'Dinas Kesehatan',
    status: 'Online',
  },
  {
    id: 'LKT-006',
    number: '06',
    name: 'Loket BPJS',
    employeeId: 'PGW-008',
    operatorName: 'Nadia Sari',
    agency: 'BPJS Kesehatan',
    status: 'Online',
  },
  {
    id: 'LKT-007',
    number: '07',
    name: 'Loket Imigrasi',
    employeeId: 'PGW-009',
    operatorName: 'Arief Wibowo',
    agency: 'Kantor Imigrasi',
    status: 'Offline',
  },
  {
    id: 'LKT-008',
    number: '08',
    name: 'Loket Pertanahan',
    employeeId: 'PGW-010',
    operatorName: 'Sari Wulandari',
    agency: 'Kantor Pertanahan',
    status: 'Online',
  },
  {
    id: 'LKT-009',
    number: '09',
    name: 'Loket Samsat',
    employeeId: 'PGW-011',
    operatorName: 'Bima Mahendra',
    agency: 'Samsat',
    status: 'Online',
  },
  {
    id: 'LKT-010',
    number: '10',
    name: 'Loket Kementerian Agama',
    employeeId: 'PGW-012',
    operatorName: 'Niken Larasati',
    agency: 'Kementerian Agama',
    status: 'Online',
  },
  {
    id: 'LKT-011',
    number: '11',
    name: 'Loket PLN',
    employeeId: 'PGW-013',
    operatorName: 'Reza Firmansyah',
    agency: 'PLN',
    status: 'Offline',
  },
  {
    id: 'LKT-012',
    number: '12',
    name: 'Loket PDAM',
    employeeId: 'PGW-014',
    operatorName: 'Tania Maharani',
    agency: 'PDAM',
    status: 'Online',
  },
];
