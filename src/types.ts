export interface Profile {
  nama: string;
  nim: string;
  jurusan: string;
  angkatan: string;
  email: string;
  telepon: string;
}

export interface Dosen {
  nama: string;
  nip: string;
  email: string;
  telepon: string;
  foto: string;
}

export interface MataKuliah {
  id: string;
  kode: string;
  nama: string;
  sks: number;
  semester: number;
  hari: string;
  jam: string;
  ruangan: string;
  dosen: Dosen;
  deskripsi: string;
  silabus: string[];
}

export interface IntentLog {
  id: string;
  timestamp: string;
  type: 'EXPLICIT' | 'IMPLICIT';
  action?: string;
  target?: string;
  data: Record<string, any>;
  description: string;
}
