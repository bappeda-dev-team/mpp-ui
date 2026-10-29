import { stagesToProcedure } from './standard-procedure.ts';

export type ServiceRecord = {
  id: string;
  serviceTypeId: string;
  serviceName: string;
  description: string;
  quota: number;
  opensAt: string;
  closesAt: string;
  estimatedDuration: number;
};

export type ServiceStandard = {
  id: string;
  serviceId: string;
  procedure: string;
};

export type ServiceSchedule = {
  id: string;
  serviceId: string;
  days: string;
  hours: string;
};

export type ServiceCatalog = {
  services: ServiceRecord[];
  standards: ServiceStandard[];
  schedules: ServiceSchedule[];
};

export const initialServices: ServiceRecord[] = [
  {
    id: 'LYN-001',
    serviceTypeId: 'JL-001',
    serviceName: 'Perubahan Data KK',
    description: 'Perubahan elemen data atau susunan anggota Kartu Keluarga.',
    quota: 60,
    opensAt: '09.00',
    closesAt: '12.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-002',
    serviceTypeId: 'JL-002',
    serviceName: 'Konsultasi NIB',
    description: 'Pendampingan pendaftaran dan perubahan Nomor Induk Berusaha.',
    quota: 40,
    opensAt: '08.00',
    closesAt: '14.30',
    estimatedDuration: 25,
  },
  {
    id: 'LYN-003',
    serviceTypeId: 'JL-003',
    serviceName: 'Validasi PBB',
    description: 'Validasi data objek dan subjek Pajak Bumi dan Bangunan.',
    quota: 50,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 15,
  },
  {
    id: 'LYN-004',
    serviceTypeId: 'JL-001',
    serviceName: 'Perekaman e-KTP',
    description: 'Perekaman biometrik dan data penduduk untuk KTP-el.',
    quota: 80,
    opensAt: '09.00',
    closesAt: '12.00',
    estimatedDuration: 15,
  },
  {
    id: 'LYN-005',
    serviceTypeId: 'JL-004',
    serviceName: 'Persetujuan Bangunan Gedung',
    description: 'Konsultasi persyaratan dan pemeriksaan awal dokumen PBG.',
    quota: 25,
    opensAt: '08.30',
    closesAt: '14.00',
    estimatedDuration: 30,
  },
  {
    id: 'LYN-006',
    serviceTypeId: 'JL-005',
    serviceName: 'Izin Praktik Tenaga Kesehatan',
    description: 'Verifikasi berkas pengajuan izin praktik tenaga kesehatan.',
    quota: 35,
    opensAt: '08.00',
    closesAt: '14.30',
    estimatedDuration: 25,
  },
  {
    id: 'LYN-007',
    serviceTypeId: 'JL-006',
    serviceName: 'Perubahan Data Kepesertaan',
    description: 'Perubahan identitas dan fasilitas kesehatan peserta JKN.',
    quota: 70,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-008',
    serviceTypeId: 'JL-007',
    serviceName: 'Aktivasi Identitas Kependudukan Digital',
    description: 'Pendampingan aktivasi Identitas Kependudukan Digital.',
    quota: 100,
    opensAt: '08.00',
    closesAt: '16.00',
    estimatedDuration: 10,
  },
  {
    id: 'LYN-009',
    serviceTypeId: 'JL-008',
    serviceName: 'Penerbitan Akta Kelahiran',
    description: 'Pemeriksaan dokumen dan pengajuan akta kelahiran.',
    quota: 45,
    opensAt: '09.00',
    closesAt: '12.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-010',
    serviceTypeId: 'JL-003',
    serviceName: 'Konsultasi Pajak Daerah',
    description: 'Konsultasi tagihan dan pembayaran pajak daerah.',
    quota: 40,
    opensAt: '08.00',
    closesAt: '15.00',
    estimatedDuration: 20,
  },
  {
    id: 'LYN-011',
    serviceTypeId: 'JL-002',
    serviceName: 'Izin Usaha',
    description: 'Pemeriksaan awal dokumen dan klasifikasi izin usaha.',
    quota: 35,
    opensAt: '08.00',
    closesAt: '14.30',
    estimatedDuration: 25,
  },
  {
    id: 'LYN-012',
    serviceTypeId: 'JL-005',
    serviceName: 'Rekomendasi Fasilitas Kesehatan',
    description: 'Pemeriksaan berkas rekomendasi fasilitas kesehatan.',
    quota: 30,
    opensAt: '08.00',
    closesAt: '14.00',
    estimatedDuration: 30,
  },
];

type LegacyStandardStage = ServiceStandard & {
  duration: number;
  order: number;
  requirements: string;
};

const initialStandardStages: LegacyStandardStage[] = [
  {
    id: 'STD-001',
    serviceId: 'LYN-001',
    procedure: 'Pemeriksaan berkas perubahan KK',
    duration: 5,
    order: 1,
    requirements:
      'Surat pengantar RT/RW\nKartu Keluarga lama\nDokumen pendukung perubahan data',
  },
  {
    id: 'STD-002',
    serviceId: 'LYN-001',
    procedure: 'Verifikasi dan pembaruan data keluarga',
    duration: 15,
    order: 2,
    requirements: 'Formulir perubahan data KK yang telah diisi',
  },
  {
    id: 'STD-003',
    serviceId: 'LYN-004',
    procedure: 'Pemeriksaan identitas pemohon',
    duration: 5,
    order: 1,
    requirements: 'Surat pengantar RT/RW\nFotokopi Kartu Keluarga',
  },
  {
    id: 'STD-004',
    serviceId: 'LYN-004',
    procedure: 'Perekaman biometrik e-KTP',
    duration: 10,
    order: 2,
    requirements:
      'Pemohon hadir untuk pengambilan foto, sidik jari, dan tanda tangan',
  },
  {
    id: 'STD-005',
    serviceId: 'LYN-009',
    procedure: 'Pemeriksaan dokumen kelahiran',
    duration: 10,
    order: 1,
    requirements:
      'Surat keterangan lahir\nKartu Keluarga\nKTP orang tua\nBuku nikah atau akta perkawinan orang tua',
  },
  {
    id: 'STD-006',
    serviceId: 'LYN-009',
    procedure: 'Verifikasi data dan penerbitan akta kelahiran',
    duration: 10,
    order: 2,
    requirements: 'Formulir permohonan akta kelahiran yang telah diisi',
  },
  // Contoh standar untuk melengkapi data layanan demo; bukan ketentuan resmi.
  {
    id: 'STD-007',
    serviceId: 'LYN-002',
    procedure: 'Pemeriksaan data usaha dan identitas pemohon',
    duration: 10,
    order: 1,
    requirements: 'KTP penanggung jawab\nNPWP bila tersedia\nData bidang usaha',
  },
  {
    id: 'STD-008',
    serviceId: 'LYN-002',
    procedure: 'Pendampingan pendaftaran atau perubahan NIB',
    duration: 15,
    order: 2,
    requirements: 'Data profil usaha\nAkses akun OSS bila sudah terdaftar',
  },
  {
    id: 'STD-009',
    serviceId: 'LYN-003',
    procedure: 'Pencocokan identitas dan objek pajak',
    duration: 5,
    order: 1,
    requirements: 'KTP pemohon\nNomor objek pajak\nSPPT PBB tahun berjalan',
  },
  {
    id: 'STD-010',
    serviceId: 'LYN-003',
    procedure: 'Validasi data PBB dan penjelasan hasil',
    duration: 10,
    order: 2,
    requirements:
      'Dokumen pendukung perubahan objek atau subjek pajak bila ada',
  },
  {
    id: 'STD-011',
    serviceId: 'LYN-005',
    procedure: 'Pemeriksaan awal dokumen rencana bangunan',
    duration: 10,
    order: 1,
    requirements:
      'Identitas pemohon\nData lokasi bangunan\nDokumen rencana bangunan',
  },
  {
    id: 'STD-012',
    serviceId: 'LYN-005',
    procedure: 'Konsultasi persyaratan PBG',
    duration: 20,
    order: 2,
    requirements:
      'Ringkasan rencana teknis bangunan\nDokumen kepemilikan atau penguasaan lahan',
  },
  {
    id: 'STD-013',
    serviceId: 'LYN-006',
    procedure: 'Pemeriksaan identitas dan dokumen tenaga kesehatan',
    duration: 10,
    order: 1,
    requirements: 'KTP pemohon\nSTR aktif\nDokumen tempat praktik',
  },
  {
    id: 'STD-014',
    serviceId: 'LYN-006',
    procedure: 'Verifikasi kelengkapan permohonan izin praktik',
    duration: 15,
    order: 2,
    requirements:
      'Surat rekomendasi organisasi profesi\nFormulir permohonan izin praktik',
  },
  {
    id: 'STD-015',
    serviceId: 'LYN-007',
    procedure: 'Pemeriksaan identitas dan kepesertaan JKN',
    duration: 5,
    order: 1,
    requirements: 'Kartu peserta JKN\nKTP dan Kartu Keluarga',
  },
  {
    id: 'STD-016',
    serviceId: 'LYN-007',
    procedure: 'Verifikasi perubahan data peserta',
    duration: 15,
    order: 2,
    requirements:
      'Dokumen pendukung perubahan identitas atau fasilitas kesehatan',
  },
  {
    id: 'STD-017',
    serviceId: 'LYN-008',
    procedure: 'Pemeriksaan identitas dan kesiapan perangkat',
    duration: 3,
    order: 1,
    requirements: 'KTP-el pemohon\nPonsel yang akan digunakan',
  },
  {
    id: 'STD-018',
    serviceId: 'LYN-008',
    procedure: 'Pendampingan aktivasi identitas digital',
    duration: 7,
    order: 2,
    requirements: 'Akses aplikasi identitas digital\nAlamat email aktif',
  },
  {
    id: 'STD-019',
    serviceId: 'LYN-010',
    procedure: 'Pemeriksaan nomor dan data pajak daerah',
    duration: 5,
    order: 1,
    requirements:
      'Nomor wajib pajak daerah atau nomor objek pajak\nIdentitas pemohon',
  },
  {
    id: 'STD-020',
    serviceId: 'LYN-010',
    procedure: 'Konsultasi tagihan dan cara pembayaran',
    duration: 15,
    order: 2,
    requirements: 'Dokumen tagihan atau bukti pembayaran bila ada',
  },
  {
    id: 'STD-021',
    serviceId: 'LYN-011',
    procedure: 'Pemeriksaan profil dan dokumen usaha',
    duration: 10,
    order: 1,
    requirements:
      'KTP penanggung jawab\nData bidang usaha\nDokumen pendirian usaha bila ada',
  },
  {
    id: 'STD-022',
    serviceId: 'LYN-011',
    procedure: 'Klasifikasi izin dan arahan pengajuan',
    duration: 15,
    order: 2,
    requirements: 'Ringkasan kegiatan usaha\nAlamat lokasi usaha',
  },
  {
    id: 'STD-023',
    serviceId: 'LYN-012',
    procedure: 'Pemeriksaan identitas dan profil fasilitas kesehatan',
    duration: 10,
    order: 1,
    requirements:
      'KTP penanggung jawab\nProfil fasilitas kesehatan\nAlamat fasilitas',
  },
  {
    id: 'STD-024',
    serviceId: 'LYN-012',
    procedure: 'Verifikasi berkas rekomendasi fasilitas kesehatan',
    duration: 20,
    order: 2,
    requirements:
      'Dokumen operasional fasilitas kesehatan\nFormulir permohonan rekomendasi',
  },
];

export const initialServiceStandards: ServiceStandard[] = initialServices.map(
  (service) => {
    const stages = initialStandardStages
      .filter((stage) => stage.serviceId === service.id)
      .sort((a, b) => a.order - b.order);
    return {
      id: stages[0]?.id ?? `STD-${service.id}`,
      serviceId: service.id,
      procedure: stagesToProcedure(stages),
    };
  },
);

export const initialServiceSchedules: ServiceSchedule[] = [
  {
    id: 'JDL-001',
    serviceId: 'LYN-001',
    days: 'Senin–Jumat',
    hours: '09.00 - 12.00',
  },
  {
    id: 'JDL-002',
    serviceId: 'LYN-002',
    days: 'Senin–Jumat',
    hours: '08.00 - 14.30',
  },
  {
    id: 'JDL-003',
    serviceId: 'LYN-003',
    days: 'Senin–Jumat',
    hours: '08.00 - 15.00',
  },
  {
    id: 'JDL-004',
    serviceId: 'LYN-004',
    days: 'Senin–Jumat',
    hours: '09.00 - 12.00',
  },
  {
    id: 'JDL-005',
    serviceId: 'LYN-005',
    days: 'Senin–Kamis',
    hours: '08.30 - 14.00',
  },
  {
    id: 'JDL-006',
    serviceId: 'LYN-006',
    days: 'Senin–Jumat',
    hours: '08.00 - 14.30',
  },
  {
    id: 'JDL-007',
    serviceId: 'LYN-007',
    days: 'Senin–Jumat',
    hours: '08.00 - 15.00',
  },
  {
    id: 'JDL-008',
    serviceId: 'LYN-008',
    days: 'Senin–Sabtu',
    hours: '08.00 - 16.00',
  },
  {
    id: 'JDL-009',
    serviceId: 'LYN-009',
    days: 'Senin–Jumat',
    hours: '09.00 - 12.00',
  },
  {
    id: 'JDL-010',
    serviceId: 'LYN-010',
    days: 'Senin–Jumat',
    hours: '08.00 - 15.00',
  },
  {
    id: 'JDL-011',
    serviceId: 'LYN-011',
    days: 'Senin–Jumat',
    hours: '08.00 - 14.30',
  },
  {
    id: 'JDL-012',
    serviceId: 'LYN-012',
    days: 'Senin–Kamis',
    hours: '08.00 - 14.00',
  },
  {
    id: 'JDL-013',
    serviceId: 'LYN-004',
    days: 'Sabtu',
    hours: '09.00 - 11.00',
  },
];

export const initialServiceCatalog: ServiceCatalog = {
  services: initialServices,
  standards: initialServiceStandards,
  schedules: initialServiceSchedules,
};

export function saveCatalogService(
  catalog: ServiceCatalog,
  service: ServiceRecord,
  standards: ServiceStandard[],
  schedules: ServiceSchedule[],
): ServiceCatalog {
  if (standards.length !== 1)
    throw new Error(
      'Setiap layanan harus memiliki tepat satu standar layanan.',
    );
  if (
    standards.some((item) => item.serviceId !== service.id) ||
    schedules.some((item) => item.serviceId !== service.id)
  ) {
    throw new Error('Standar dan jadwal harus terhubung ke layanan yang sama.');
  }
  return {
    services: catalog.services.some((item) => item.id === service.id)
      ? catalog.services.map((item) =>
          item.id === service.id ? service : item,
        )
      : [...catalog.services, service],
    standards: [
      ...catalog.standards.filter((item) => item.serviceId !== service.id),
      ...standards,
    ],
    schedules: [
      ...catalog.schedules.filter((item) => item.serviceId !== service.id),
      ...schedules,
    ],
  };
}

export function removeCatalogServices(
  catalog: ServiceCatalog,
  ids: ReadonlySet<string>,
): ServiceCatalog {
  return {
    services: catalog.services.filter((item) => !ids.has(item.id)),
    standards: catalog.standards.filter((item) => !ids.has(item.serviceId)),
    schedules: catalog.schedules.filter((item) => !ids.has(item.serviceId)),
  };
}
