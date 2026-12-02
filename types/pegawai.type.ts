export type Pegawai = {
  id: string;
  nama: string;
  nip: string;
  email: string | null;
  kodeIpp: string;
  ipp: string;
  role: string;
  aktif: boolean;
};

type CreatePegawaiInput = {
  nama: string;
  email: string;
  password: string;
};

export type CreateOperatorInput = CreatePegawaiInput & { nip: string };

export type CreateAdminIppInput = CreatePegawaiInput & {
  nip?: string;
  kodeIpp: string;
};

export type CreatedPegawai<Role extends 'operator' | 'admin_ipp'> = {
  nama: string;
  email: string;
  role: Role;
  namaIpp: string;
};
