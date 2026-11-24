export type CustomerReview = {
  id: string;
  queueNumber: string;
  customerName: string;
  agency: string;
  service: string;
  counter: string;
  rating: number;
  feedback: string;
  submittedDate: string;
  submittedTime: string;
};

const customerNames = [
  'Aulia Rahman',
  'Dinda Maharani',
  'Rizal Saputra',
  'Nabila Putri',
  'Fikri Hidayat',
  'Salsa Nuraini',
  'Bayu Prakoso',
  'Mira Anggraini',
  'Ilham Maulana',
  'Rani Wulandari',
  'Dio Firmansyah',
  'Anisa Ramadhani',
];

const agencies = [
  'Disdukcapil',
  'DPMPTSP',
  'Bapenda',
  'Dinas Kesehatan',
  'BPJS Kesehatan',
  'Kantor Imigrasi',
];

const services = [
  'Perubahan Kartu Keluarga',
  'Konsultasi NIB',
  'Validasi PBB',
  'Izin Praktik Tenaga Kesehatan',
  'Perubahan Data Kepesertaan',
  'Pembuatan Paspor',
];

const feedbackSamples = [
  'Petugas ramah dan prosesnya lebih cepat dari perkiraan.',
  'Informasi persyaratan jelas, jadi tidak perlu bolak-balik.',
  'Antrean cukup tertib, tetapi waktu tunggu masih bisa dipercepat.',
  'Pelayanannya baik dan petugas membantu menjelaskan setiap tahap.',
  'Ruang tunggu nyaman, nomor antrean terdengar dengan jelas.',
  'Proses selesai dengan baik, namun papan informasi perlu diperbesar.',
  'Sangat terbantu karena petugas menjelaskan dokumen yang kurang.',
  'Loket mudah ditemukan dan pelayanan berjalan lancar.',
  'Waktu tunggu agak lama saat jam ramai.',
  'Pelayanan cepat, sistem antreannya juga mudah dipahami.',
];

const ratingPattern = [
  5, 4, 5, 3, 4, 5, 5, 2, 5, 4, 3, 5, 5, 4, 5, 5, 4, 5, 5, 4, 5, 4, 3, 5, 5, 4,
  5, 2, 5, 4, 5, 5, 5, 4, 5, 1,
];

export const customerReviews: CustomerReview[] = Array.from(
  { length: 36 },
  (_, index) => {
    const agencyIndex = index % agencies.length;
    const day = 8 - (index % 7);
    const hour = 8 + (index % 8);
    const minute = (index * 7) % 60;

    return {
      id: `ULS-${String(index + 1).padStart(3, '0')}`,
      queueNumber: `${String.fromCharCode(65 + agencyIndex)}-${String(101 + index).padStart(3, '0')}`,
      customerName: customerNames[index % customerNames.length],
      agency: agencies[agencyIndex],
      service: services[agencyIndex],
      counter: `Loket ${String((index % 12) + 1).padStart(2, '0')}`,
      rating: ratingPattern[index % ratingPattern.length],
      feedback: feedbackSamples[index % feedbackSamples.length],
      submittedDate: `${String(day).padStart(2, '0')} Okt 2026`,
      submittedTime: `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`,
    };
  },
);
