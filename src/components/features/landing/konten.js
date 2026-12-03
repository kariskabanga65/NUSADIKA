import { BookOpen, ChartColumn, ClipboardCheck, FileCheck2, FileText, GraduationCap, History, ListChecks, Presentation, UserCog, Users } from 'lucide-react';

// Konten landing page. Setiap item merujuk fitur yang benar-benar ada di aplikasi.
export const NAVIGASI = [
  { href: '#layanan', label: 'Layanan' },
  { href: '#peran', label: 'Peran' },
  { href: '#alur', label: 'Alur Akademik' },
  { href: '#informasi', label: 'Informasi' },
];

export const LAYANAN = [
  { icon: Users, judul: 'Data Master', isi: 'Kelola data mahasiswa, dosen, dan mata kuliah dalam satu tempat yang rapi.', role: 'Admin' },
  { icon: BookOpen, judul: 'Katalog Mata Kuliah', isi: 'Telusuri mata kuliah yang dibuka beserta SKS, semester, dan dosen pengampu.', role: 'Mahasiswa' },
  { icon: ClipboardCheck, judul: 'Pengisian KRS', isi: 'Susun rencana studi dengan SKS Meter yang menjaga beban tetap dalam batas.', role: 'Mahasiswa' },
  { icon: FileCheck2, judul: 'Persetujuan KRS', isi: 'Periksa KRS yang diajukan, lalu setujui atau tolak disertai catatan.', role: 'Admin' },
  { icon: ListChecks, judul: 'Input Nilai', isi: 'Isi nilai peserta untuk setiap mata kuliah yang diampu.', role: 'Dosen' },
  { icon: ChartColumn, judul: 'Rekap Nilai', isi: 'Lihat sebaran nilai per mata kuliah dan per periode akademik.', role: 'Dosen' },
  { icon: FileText, judul: 'Nilai & KHS', isi: 'Kartu Hasil Studi bergaya transkrip lengkap dengan IP semester.', role: 'Mahasiswa' },
  { icon: History, judul: 'Riwayat KRS', isi: 'Jejak pengajuan KRS dari semester ke semester beserta statusnya.', role: 'Mahasiswa' },
];

export const PERAN = [
  {
    icon: UserCog,
    nama: 'Admin',
    ringkas: 'Bagian akademik yang menjaga data tetap benar.',
    tugas: ['Mengelola data mahasiswa, dosen, dan mata kuliah', 'Memproses persetujuan KRS', 'Memantau data nilai seluruh mata kuliah'],
  },
  {
    icon: Presentation,
    nama: 'Dosen',
    ringkas: 'Pengampu yang menilai perkembangan mahasiswa.',
    tugas: ['Melihat mata kuliah yang diampu', 'Melihat daftar peserta dan mengisi nilai', 'Membaca rekap nilai per periode'],
  },
  {
    icon: GraduationCap,
    nama: 'Mahasiswa',
    ringkas: 'Pusat perjalanan studi, dari rencana hingga hasil.',
    tugas: ['Menelusuri katalog mata kuliah', 'Menyusun dan mengajukan KRS', 'Melihat nilai dan Kartu Hasil Studi'],
  },
];

export const ALUR = [
  { judul: 'Data disiapkan', isi: 'Admin menyiapkan data mahasiswa, dosen, dan mata kuliah periode berjalan.', role: 'Admin' },
  { judul: 'KRS diajukan', isi: 'Mahasiswa memilih mata kuliah sesuai batas SKS, lalu mengajukan KRS.', role: 'Mahasiswa' },
  { judul: 'KRS diproses', isi: 'Admin memeriksa pengajuan dan menyetujui atau menolaknya.', role: 'Admin' },
  { judul: 'Nilai diisi', isi: 'Dosen mengisi nilai peserta pada mata kuliah yang diampu.', role: 'Dosen' },
  { judul: 'KHS terbit', isi: 'Mahasiswa melihat nilai dan IP semester di Kartu Hasil Studi.', role: 'Mahasiswa' },
];
