// Konstanta dan konfigurasi tunggal (design.md §21.2).
export const APP_NAME = 'NUSADIKA';
export const SUBJUDUL = 'Academic Information System';
export const NAMA_LENGKAP = 'NUSADIKA – Sistem Informasi Akademik Terintegrasi';
export const PILAR = ['Indonesian Identity', 'Modern Academic', 'Digital Innovation'];
export const TAGLINE = 'Connecting Knowledge, Building the Future.';

export const MAKS_SKS = 24; // [ASUMSI A-007]
export const BARIS_PER_HALAMAN = 10; // [ASUMSI A-015]
export const PANJANG_MIN_PASSWORD = 8; // [ASUMSI A-014]
export const DURASI_SESI_DETIK = 8 * 60 * 60; // [ASUMSI A-013]
export const PROGRAM_STUDI = ['Sistem Informasi', 'Teknik Informatika', 'Ilmu Komputer']; // [ASUMSI-D-03]
export const ZONA_WAKTU = 'Asia/Makassar'; // [ASUMSI-D-07]

// Periode akademik aktif dibaca dari environment [ASUMSI A-002]. Hanya untuk kode server.
export function periodeAktif() {
  return {
    tahunAkademik: process.env.TAHUN_AKADEMIK_AKTIF || '2026/2027',
    semester: process.env.SEMESTER_AKTIF || 'GANJIL',
  };
}
