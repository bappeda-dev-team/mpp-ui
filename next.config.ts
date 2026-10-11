import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/admin/verifikasi-akun',
        destination: '/admin-opd/verifikasi-akun',
        permanent: true,
      },
      {
        source: '/admin/kelola-layanan',
        destination: '/admin-opd/kelola-layanan',
        permanent: true,
      },
      {
        source: '/admin/registrasi-loket',
        destination: '/admin-opd/registrasi-loket',
        permanent: true,
      },
      {
        source: '/admin/alokasi-shift',
        destination: '/admin-opd/alokasi-shift',
        permanent: true,
      },
      {
        source: '/admin/rating-masukan',
        destination: '/admin-opd/rating-masukan',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
