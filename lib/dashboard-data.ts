export type DashboardPeriod = 'daily' | 'weekly' | 'monthly';

export type DashboardQueueStatus =
  | 'Terdaftar'
  | 'Check-in'
  | 'Dipanggil'
  | 'Dilayani'
  | 'Selesai'
  | 'Dibatalkan';

export type DashboardModule =
  | 'operational-summary'
  | 'visitor-trend'
  | 'visitors-by-opd'
  | 'visitors-by-service'
  | 'ratings-by-opd'
  | 'counter-flow'
  | 'queues'
  | 'counter-status'
  | 'feedback';

export type DashboardFilters = {
  period: DashboardPeriod;
  opdId: string;
  serviceId: string;
  counterId: string;
  status: DashboardQueueStatus | '';
};

export type DashboardOpd = {
  id: string;
  name: string;
  visitors: number;
  rating: number;
  reviews: number;
};

export type DashboardService = {
  id: string;
  opdId: string;
  name: string;
  visitors: number;
};

export type DashboardCounter = {
  id: string;
  label: string;
  opdId: string;
  operator: string;
  status: 'Online' | 'Istirahat' | 'Offline';
};

export type DashboardCounterView = DashboardCounter & {
  activeTicket: string;
};

export type DashboardQueueRow = {
  id: string;
  number: string;
  visitor: string;
  opdId: string;
  serviceId: string;
  counterId: string | null;
  registeredAt: string;
  checkInAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  status: DashboardQueueStatus;
};

export type DashboardFeedback = {
  id: string;
  queueId: string;
  rating: number;
  comment: string;
};

export type DashboardFeedbackView = DashboardFeedback & {
  queueNumber: string;
  visitor: string;
  opdId: string;
  serviceId: string;
  counterId: string | null;
};

export const dashboardQueueStatuses: DashboardQueueStatus[] = [
  'Terdaftar',
  'Check-in',
  'Dipanggil',
  'Dilayani',
  'Selesai',
  'Dibatalkan',
];

export const dashboardOpds: DashboardOpd[] = [
  {
    id: 'disdukcapil',
    name: 'Disdukcapil',
    visitors: 67,
    rating: 4.82,
    reviews: 34,
  },
  { id: 'dpmptsp', name: 'DPMPTSP', visitors: 55, rating: 4.68, reviews: 28 },
  { id: 'bapenda', name: 'Bapenda', visitors: 42, rating: 4.74, reviews: 21 },
  {
    id: 'dinkes',
    name: 'Dinas Kesehatan',
    visitors: 34,
    rating: 4.61,
    reviews: 17,
  },
  {
    id: 'bpjs',
    name: 'BPJS Kesehatan',
    visitors: 31,
    rating: 4.77,
    reviews: 15,
  },
  {
    id: 'helpdesk',
    name: 'Helpdesk MPP',
    visitors: 21,
    rating: 4.56,
    reviews: 11,
  },
];

export const dashboardServices: DashboardService[] = [
  {
    id: 'perekaman-ktp',
    opdId: 'disdukcapil',
    name: 'Perekaman KTP-el',
    visitors: 27,
  },
  {
    id: 'perubahan-kk',
    opdId: 'disdukcapil',
    name: 'Perubahan Kartu Keluarga',
    visitors: 23,
  },
  {
    id: 'akta-kelahiran',
    opdId: 'disdukcapil',
    name: 'Akta Kelahiran',
    visitors: 17,
  },
  {
    id: 'konsultasi-nib',
    opdId: 'dpmptsp',
    name: 'Konsultasi NIB',
    visitors: 22,
  },
  { id: 'izin-usaha', opdId: 'dpmptsp', name: 'Izin Usaha', visitors: 19 },
  {
    id: 'izin-bangunan',
    opdId: 'dpmptsp',
    name: 'Persetujuan Bangunan Gedung',
    visitors: 14,
  },
  {
    id: 'pbb',
    opdId: 'bapenda',
    name: 'Pajak Bumi dan Bangunan',
    visitors: 23,
  },
  {
    id: 'pajak-daerah',
    opdId: 'bapenda',
    name: 'Konsultasi Pajak Daerah',
    visitors: 19,
  },
  {
    id: 'izin-praktik',
    opdId: 'dinkes',
    name: 'Izin Praktik Tenaga Kesehatan',
    visitors: 19,
  },
  {
    id: 'rekomendasi-kesehatan',
    opdId: 'dinkes',
    name: 'Rekomendasi Fasilitas Kesehatan',
    visitors: 15,
  },
  {
    id: 'kepesertaan-bpjs',
    opdId: 'bpjs',
    name: 'Perubahan Data Kepesertaan',
    visitors: 31,
  },
  {
    id: 'bantuan-digital',
    opdId: 'helpdesk',
    name: 'Pendampingan Layanan Digital',
    visitors: 21,
  },
];

export const dashboardCounters: DashboardCounter[] = [
  {
    id: '01',
    label: 'Loket 01',
    opdId: 'disdukcapil',
    operator: 'Sinta Rahma',
    status: 'Online',
  },
  {
    id: '02',
    label: 'Loket 02',
    opdId: 'disdukcapil',
    operator: 'Raka Aditya',
    status: 'Online',
  },
  {
    id: '03',
    label: 'Loket 03',
    opdId: 'dpmptsp',
    operator: 'Dewi Lestari',
    status: 'Online',
  },
  {
    id: '04',
    label: 'Loket 04',
    opdId: 'dpmptsp',
    operator: 'Maya Putri',
    status: 'Online',
  },
  {
    id: '05',
    label: 'Loket 05',
    opdId: 'bapenda',
    operator: 'Bagus Wicaksono',
    status: 'Istirahat',
  },
  {
    id: '06',
    label: 'Loket 06',
    opdId: 'dinkes',
    operator: 'Nadia Sari',
    status: 'Online',
  },
  {
    id: '07',
    label: 'Loket 07',
    opdId: 'bpjs',
    operator: 'Fajar Nugraha',
    status: 'Online',
  },
  {
    id: '08',
    label: 'Loket 08',
    opdId: 'helpdesk',
    operator: 'Intan Permata',
    status: 'Offline',
  },
];

const visitorFirstNames = [
  'Aditya',
  'Aisyah',
  'Andi',
  'Anisa',
  'Bagus',
  'Bayu',
  'Citra',
  'Dedi',
  'Dewi',
  'Dimas',
  'Fajar',
  'Fitri',
  'Hendra',
  'Intan',
  'Lina',
  'Maya',
  'Nadia',
  'Putri',
  'Rahma',
  'Rizky',
];

const visitorLastNames = [
  'Adinata',
  'Anggraini',
  'Fauzan',
  'Handayani',
  'Hidayat',
  'Irawan',
  'Kurniasih',
  'Lestari',
  'Maulana',
  'Mulyani',
  'Nugraha',
  'Oktaviani',
  'Pratama',
  'Ramadhan',
  'Saputra',
  'Sari',
  'Setiawan',
  'Utami',
  'Wijaya',
  'Wulandari',
];

const queuePrefixes: Record<string, string> = {
  disdukcapil: 'DK',
  dpmptsp: 'PT',
  bapenda: 'PD',
  dinkes: 'KS',
  bpjs: 'BP',
  helpdesk: 'HM',
};

const additionalQueueStatuses: DashboardQueueStatus[] = [
  ...Array(154).fill('Selesai' as const),
  ...Array(23).fill('Dilayani' as const),
  ...Array(17).fill('Dipanggil' as const),
  ...Array(17).fill('Check-in' as const),
  ...Array(14).fill('Terdaftar' as const),
  ...Array(9).fill('Dibatalkan' as const),
];

const onlineOpdIds = new Set(
  dashboardCounters
    .filter((counter) => counter.status === 'Online')
    .map((counter) => counter.opdId),
);
const servicesWithOnlineCounters = dashboardServices.filter((service) =>
  onlineOpdIds.has(service.opdId),
);

function formatQueueTime(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, '0')}.${minutes.toString().padStart(2, '0')}`;
}

function createAdditionalQueueRows(): DashboardQueueRow[] {
  return Array.from({ length: 234 }, (_, index) => {
    const rowNumber = index + 17;
    const status =
      additionalQueueStatuses[(index * 73) % additionalQueueStatuses.length];
    const isActive = status === 'Dipanggil' || status === 'Dilayani';
    const candidateService =
      dashboardServices[
        (index * 7 + Math.floor(index / 12)) % dashboardServices.length
      ];
    const service =
      isActive && !onlineOpdIds.has(candidateService.opdId)
        ? servicesWithOnlineCounters[index % servicesWithOnlineCounters.length]
        : candidateService;
    const opdCounters = dashboardCounters.filter(
      (counter) =>
        counter.opdId === service.opdId &&
        (!isActive || counter.status === 'Online'),
    );
    const counter = opdCounters[index % opdCounters.length];
    const registeredMinutes =
      7 * 60 + ((index * 7 + Math.floor(index / 12) * 11) % (8 * 60 + 30));
    const checkInMinutes = registeredMinutes + 4 + (index % 9);
    const startedMinutes = checkInMinutes + 8 + ((index * 3) % 22);
    const completedMinutes = startedMinutes + 10 + ((index * 5) % 28);
    const hasCheckedIn = status !== 'Terdaftar';
    const hasStarted = status === 'Dilayani' || status === 'Selesai';
    const hasCounter =
      status === 'Dipanggil' || status === 'Dilayani' || status === 'Selesai';

    return {
      id: `q${rowNumber}`,
      number: `${queuePrefixes[service.opdId]}-${(index + 100).toString().padStart(3, '0')}`,
      visitor: `${visitorFirstNames[index % visitorFirstNames.length]} ${
        visitorLastNames[
          (index * 11 + Math.floor(index / visitorFirstNames.length)) %
            visitorLastNames.length
        ]
      }`,
      opdId: service.opdId,
      serviceId: service.id,
      counterId: hasCounter ? counter.id : null,
      registeredAt: formatQueueTime(registeredMinutes),
      checkInAt: hasCheckedIn ? formatQueueTime(checkInMinutes) : null,
      startedAt: hasStarted ? formatQueueTime(startedMinutes) : null,
      completedAt:
        status === 'Selesai' ? formatQueueTime(completedMinutes) : null,
      status,
    };
  });
}

export const dashboardQueueRows: DashboardQueueRow[] = [
  {
    id: 'q1',
    number: 'DK-023',
    visitor: 'Rina Kurniasih',
    opdId: 'disdukcapil',
    serviceId: 'perekaman-ktp',
    counterId: '01',
    registeredAt: '09.00',
    checkInAt: '09.10',
    startedAt: null,
    completedAt: null,
    status: 'Dipanggil',
  },
  {
    id: 'q2',
    number: 'DK-024',
    visitor: 'Andi Pratama',
    opdId: 'disdukcapil',
    serviceId: 'perekaman-ktp',
    counterId: null,
    registeredAt: '09.04',
    checkInAt: '09.14',
    startedAt: null,
    completedAt: null,
    status: 'Check-in',
  },
  {
    id: 'q3',
    number: 'DK-025',
    visitor: 'Nur Aisyah',
    opdId: 'disdukcapil',
    serviceId: 'perubahan-kk',
    counterId: null,
    registeredAt: '09.08',
    checkInAt: null,
    startedAt: null,
    completedAt: null,
    status: 'Terdaftar',
  },
  {
    id: 'q4',
    number: 'PT-015',
    visitor: 'Dimas Saputra',
    opdId: 'dpmptsp',
    serviceId: 'konsultasi-nib',
    counterId: '03',
    registeredAt: '08.44',
    checkInAt: '08.51',
    startedAt: '09.05',
    completedAt: null,
    status: 'Dilayani',
  },
  {
    id: 'q5',
    number: 'PT-016',
    visitor: 'Putri Maharani',
    opdId: 'dpmptsp',
    serviceId: 'izin-usaha',
    counterId: '03',
    registeredAt: '09.01',
    checkInAt: '09.12',
    startedAt: null,
    completedAt: null,
    status: 'Dipanggil',
  },
  {
    id: 'q6',
    number: 'PD-011',
    visitor: 'Agus Setiawan',
    opdId: 'bapenda',
    serviceId: 'pbb',
    counterId: null,
    registeredAt: '08.35',
    checkInAt: '08.47',
    startedAt: null,
    completedAt: null,
    status: 'Check-in',
  },
  {
    id: 'q7',
    number: 'KS-008',
    visitor: 'Maya Salsabila',
    opdId: 'dinkes',
    serviceId: 'izin-praktik',
    counterId: '06',
    registeredAt: '08.42',
    checkInAt: '08.52',
    startedAt: '09.08',
    completedAt: null,
    status: 'Dilayani',
  },
  {
    id: 'q8',
    number: 'BP-009',
    visitor: 'Bayu Ramadhan',
    opdId: 'bpjs',
    serviceId: 'kepesertaan-bpjs',
    counterId: '07',
    registeredAt: '08.49',
    checkInAt: '08.58',
    startedAt: null,
    completedAt: null,
    status: 'Dipanggil',
  },
  {
    id: 'q9',
    number: 'HM-004',
    visitor: 'Sari Wulandari',
    opdId: 'helpdesk',
    serviceId: 'bantuan-digital',
    counterId: null,
    registeredAt: '08.39',
    checkInAt: '08.49',
    startedAt: null,
    completedAt: null,
    status: 'Check-in',
  },
  {
    id: 'q10',
    number: 'DK-019',
    visitor: 'Hendra Wijaya',
    opdId: 'disdukcapil',
    serviceId: 'perubahan-kk',
    counterId: '02',
    registeredAt: '08.16',
    checkInAt: '08.27',
    startedAt: '08.44',
    completedAt: '09.02',
    status: 'Selesai',
  },
  {
    id: 'q11',
    number: 'PT-012',
    visitor: 'Lina Marlina',
    opdId: 'dpmptsp',
    serviceId: 'konsultasi-nib',
    counterId: '03',
    registeredAt: '08.05',
    checkInAt: '08.17',
    startedAt: '08.37',
    completedAt: '08.56',
    status: 'Selesai',
  },
  {
    id: 'q12',
    number: 'PD-007',
    visitor: 'Reza Maulana',
    opdId: 'bapenda',
    serviceId: 'pbb',
    counterId: '05',
    registeredAt: '07.58',
    checkInAt: '08.09',
    startedAt: '08.31',
    completedAt: '08.43',
    status: 'Selesai',
  },
  {
    id: 'q13',
    number: 'PT-013',
    visitor: 'Rahma Oktaviani',
    opdId: 'dpmptsp',
    serviceId: 'izin-usaha',
    counterId: '04',
    registeredAt: '08.12',
    checkInAt: '08.24',
    startedAt: null,
    completedAt: null,
    status: 'Dibatalkan',
  },
  {
    id: 'q14',
    number: 'DK-020',
    visitor: 'Dedi Irawan',
    opdId: 'disdukcapil',
    serviceId: 'perekaman-ktp',
    counterId: '01',
    registeredAt: '08.21',
    checkInAt: '08.30',
    startedAt: '08.46',
    completedAt: '09.01',
    status: 'Selesai',
  },
  {
    id: 'q15',
    number: 'KS-006',
    visitor: 'Fitri Handayani',
    opdId: 'dinkes',
    serviceId: 'izin-praktik',
    counterId: '06',
    registeredAt: '08.02',
    checkInAt: '08.14',
    startedAt: '08.34',
    completedAt: '08.55',
    status: 'Selesai',
  },
  {
    id: 'q16',
    number: 'BP-007',
    visitor: 'Taufik Hidayat',
    opdId: 'bpjs',
    serviceId: 'kepesertaan-bpjs',
    counterId: '07',
    registeredAt: '08.09',
    checkInAt: '08.19',
    startedAt: '08.36',
    completedAt: '08.51',
    status: 'Selesai',
  },
  ...createAdditionalQueueRows(),
];

export const dashboardFeedback: DashboardFeedback[] = [
  {
    id: 'f1',
    queueId: 'q10',
    rating: 5,
    comment: 'Persyaratan dijelaskan sebelum pelayanan dimulai.',
  },
  {
    id: 'f2',
    queueId: 'q11',
    rating: 4,
    comment: 'Pelayanan baik dan petugas membantu koreksi data.',
  },
  {
    id: 'f3',
    queueId: 'q12',
    rating: 4,
    comment: 'Informasi pajak mudah dipahami.',
  },
  {
    id: 'f4',
    queueId: 'q14',
    rating: 5,
    comment: 'Proses perekaman berjalan cepat dan jelas.',
  },
  {
    id: 'f5',
    queueId: 'q15',
    rating: 4,
    comment: 'Alur mudah diikuti dan petugas responsif.',
  },
  {
    id: 'f6',
    queueId: 'q16',
    rating: 5,
    comment: 'Perubahan data selesai dalam satu kunjungan.',
  },
];

const dashboardTrends: Record<
  DashboardPeriod,
  { label: string; registered: number; checkin: number; completed: number }[]
> = {
  daily: [
    { label: '07.00', registered: 18, checkin: 14, completed: 6 },
    { label: '08.00', registered: 32, checkin: 28, completed: 14 },
    { label: '09.00', registered: 47, checkin: 42, completed: 25 },
    { label: '10.00', registered: 39, checkin: 36, completed: 27 },
    { label: '11.00', registered: 29, checkin: 27, completed: 23 },
    { label: '12.00', registered: 16, checkin: 15, completed: 15 },
    { label: '13.00', registered: 31, checkin: 29, completed: 21 },
    { label: '14.00', registered: 24, checkin: 22, completed: 18 },
    { label: '15.00', registered: 14, checkin: 12, completed: 11 },
  ],
  weekly: [
    { label: 'Sen', registered: 386, checkin: 342, completed: 318 },
    { label: 'Sel', registered: 414, checkin: 371, completed: 349 },
    { label: 'Rab', registered: 365, checkin: 328, completed: 316 },
    { label: 'Kam', registered: 438, checkin: 395, completed: 367 },
    { label: 'Jum', registered: 321, checkin: 287, completed: 276 },
    { label: 'Sab', registered: 189, checkin: 164, completed: 153 },
    { label: 'Min', registered: 108, checkin: 92, completed: 88 },
  ],
  monthly: [
    { label: 'Pekan 1', registered: 2034, checkin: 1812, completed: 1714 },
    { label: 'Pekan 2', registered: 2185, checkin: 1946, completed: 1838 },
    { label: 'Pekan 3', registered: 1982, checkin: 1768, completed: 1691 },
    { label: 'Pekan 4', registered: 2286, checkin: 2041, completed: 1926 },
  ],
};

const periodMultiplier: Record<DashboardPeriod, number> = {
  daily: 1,
  weekly: 6.1,
  monthly: 24.2,
};

const totalBaseVisitors = dashboardOpds.reduce(
  (total, opd) => total + opd.visitors,
  0,
);

function timeToMinutes(value: string) {
  const [hours, minutes] = value.split('.').map(Number);
  return hours * 60 + minutes;
}

export function getQueueWaitMinutes(row: DashboardQueueRow) {
  if (!row.checkInAt || !row.startedAt) return null;
  return Math.max(
    0,
    timeToMinutes(row.startedAt) - timeToMinutes(row.checkInAt),
  );
}

export function getOpdName(id: string) {
  return dashboardOpds.find((opd) => opd.id === id)?.name ?? '-';
}

export function getServiceName(id: string) {
  return dashboardServices.find((service) => service.id === id)?.name ?? '-';
}

export function getCounterName(id: string | null) {
  if (!id) return '-';
  return dashboardCounters.find((counter) => counter.id === id)?.label ?? '-';
}

export function getDashboardData(filters: DashboardFilters) {
  const selectedService = dashboardServices.find(
    (service) => service.id === filters.serviceId,
  );
  const selectedCounter = dashboardCounters.find(
    (counter) => counter.id === filters.counterId,
  );
  const effectiveOpdId =
    selectedCounter?.opdId ?? selectedService?.opdId ?? filters.opdId;

  const scopedOpds = dashboardOpds.filter(
    (opd) => !effectiveOpdId || opd.id === effectiveOpdId,
  );
  const scopedServices = dashboardServices.filter(
    (service) =>
      (!effectiveOpdId || service.opdId === effectiveOpdId) &&
      (!filters.serviceId || service.id === filters.serviceId),
  );
  const scopedCounters = dashboardCounters.filter(
    (counter) =>
      (!effectiveOpdId || counter.opdId === effectiveOpdId) &&
      (!filters.counterId || counter.id === filters.counterId),
  );
  const scopedQueueRows = dashboardQueueRows.filter(
    (row) =>
      (!effectiveOpdId || row.opdId === effectiveOpdId) &&
      (!filters.serviceId || row.serviceId === filters.serviceId) &&
      (!filters.counterId || row.counterId === filters.counterId),
  );
  const queueRows = scopedQueueRows.filter(
    (row) => !filters.status || row.status === filters.status,
  );
  const scopeVisitors = selectedService
    ? selectedService.visitors
    : effectiveOpdId
      ? (dashboardOpds.find((opd) => opd.id === effectiveOpdId)?.visitors ?? 0)
      : totalBaseVisitors;
  const scopeScale = Math.max(scopeVisitors / totalBaseVisitors, 0.035);
  const multiplier = periodMultiplier[filters.period];
  const trend = dashboardTrends[filters.period].map((point) => ({
    ...point,
    registered: Math.max(1, Math.round(point.registered * scopeScale)),
    checkin: Math.max(1, Math.round(point.checkin * scopeScale)),
    completed: Math.max(1, Math.round(point.completed * scopeScale)),
  }));
  const visitorsByOpd = scopedOpds
    .map((opd) => ({
      name: opd.name,
      visitors: Math.round(
        (selectedService ? selectedService.visitors : opd.visitors) *
          multiplier,
      ),
    }))
    .sort((a, b) => b.visitors - a.visitors);
  const visitorsByService = scopedServices
    .map((service) => ({
      name: service.name,
      visitors: Math.round(service.visitors * multiplier),
    }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 10);
  const ratingsByOpd = scopedOpds.map((opd) => ({
    name: opd.name,
    rating: opd.rating,
    reviews: Math.round(opd.reviews * multiplier),
  }));
  const rowsWithWait = queueRows
    .map((row) => getQueueWaitMinutes(row))
    .filter((value): value is number => value !== null);
  const averageWait = rowsWithWait.length
    ? Math.round(
        rowsWithWait.reduce((total, value) => total + value, 0) /
          rowsWithWait.length,
      )
    : 0;
  const activeCounters = scopedCounters.filter(
    (counter) => counter.status === 'Online',
  ).length;
  const completed =
    filters.status && filters.status !== 'Selesai'
      ? 0
      : trend.reduce((total, point) => total + point.completed, 0);
  const counterFlowRows = filters.status ? queueRows : scopedQueueRows;
  const counterFlow = scopedCounters.map((counter) => ({
    name: counter.label,
    dipanggil: counterFlowRows.filter(
      (row) => row.counterId === counter.id && row.status === 'Dipanggil',
    ).length,
    dilayani: counterFlowRows.filter(
      (row) => row.counterId === counter.id && row.status === 'Dilayani',
    ).length,
    selesai: counterFlowRows.filter(
      (row) => row.counterId === counter.id && row.status === 'Selesai',
    ).length,
  }));
  const counters: DashboardCounterView[] = scopedCounters.map((counter) => ({
    ...counter,
    activeTicket:
      counter.status === 'Online'
        ? (scopedQueueRows.find(
            (row) =>
              row.counterId === counter.id &&
              (row.status === 'Dipanggil' || row.status === 'Dilayani'),
          )?.number ?? '-')
        : '-',
  }));
  const scopedQueueIds = new Set(queueRows.map((row) => row.id));
  const feedbackRows: DashboardFeedbackView[] = dashboardFeedback
    .filter((feedback) => scopedQueueIds.has(feedback.queueId))
    .map((feedback) => {
      const queue = dashboardQueueRows.find(
        (row) => row.id === feedback.queueId,
      );
      return {
        ...feedback,
        queueNumber: queue?.number ?? '-',
        visitor: queue?.visitor ?? '-',
        opdId: queue?.opdId ?? '',
        serviceId: queue?.serviceId ?? '',
        counterId: queue?.counterId ?? null,
      };
    });

  return {
    summary: {
      averageWait,
      activeCounters,
      totalCounters: scopedCounters.length,
      completed,
    },
    trend,
    visitorsByOpd,
    visitorsByService,
    ratingsByOpd,
    counterFlow,
    counterStatus: {
      online: activeCounters,
      offline: Math.max(0, scopedCounters.length - activeCounters),
    },
    queueRows,
    counters,
    feedbackRows,
  };
}
