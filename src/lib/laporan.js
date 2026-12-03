// Jenis laporan P-19 (/admin/laporan/[jenis]) dan pembacaan filternya (FR-054).
import { bacaBilangan } from '@/lib/api/params';
import { ApiError } from '@/lib/api/response';
import { PROGRAM_STUDI, periodeAktif } from '@/lib/config';
import { STATUS_MAHASISWA } from '@/lib/validation/master';

export const JENIS_LAPORAN = [
  { jenis: 'mahasiswa', label: 'Mahasiswa' },
  { jenis: 'mata-kuliah', label: 'Mata Kuliah' },
  { jenis: 'krs', label: 'KRS' },
  { jenis: 'nilai', label: 'Nilai' },
];

const salah = (nama) => new ApiError(400, 'VALIDATION_ERROR', `Parameter ${nama} tidak valid.`);

function pilihan(nilai, daftar, nama) {
  if (!nilai) return null;
  if (!daftar.includes(nilai)) throw salah(nama);
  return nilai;
}

// periode: { tahunAkademik, semester } atau null (dipakai periode aktif).
// Melempar 400 bila filter tidak valid; halaman server menangkapnya dan memakai default.
export function filterLaporan(jenis, ambil, periode) {
  const aktif = periodeAktif();
  const p = periode ?? aktif;
  if (!/^\d{4}\/\d{4}$/.test(p.tahunAkademik) || !['GANJIL', 'GENAP'].includes(p.semester)) throw salah('periode');
  switch (jenis) {
    case 'mahasiswa':
      return {
        programStudi: pilihan(ambil('programStudi'), PROGRAM_STUDI, 'programStudi'),
        angkatan: bacaBilangan({ get: ambil }, 'angkatan', { min: 1900, max: 2100 }),
        status: pilihan(ambil('status'), STATUS_MAHASISWA, 'status'),
      };
    case 'mata-kuliah':
      return { ...p, semesterMk: bacaBilangan({ get: ambil }, 'semesterMk', { min: 1, max: 8 }) };
    case 'krs':
      return { ...p, programStudi: pilihan(ambil('programStudi'), PROGRAM_STUDI, 'programStudi') };
    case 'nilai':
      return { ...p, mataKuliahId: bacaBilangan({ get: ambil }, 'mataKuliahId', { min: 1 }) };
    default:
      return null;
  }
}
