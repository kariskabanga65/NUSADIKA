import { labelSemesterAkademik } from './format';

// Periode dikodekan di URL sebagai "2026/2027|GANJIL".
export const kodePeriode = (p) => `${p.tahunAkademik}|${p.semester}`;
export const labelPeriode = (p) => `${p.tahunAkademik} ${labelSemesterAkademik(p.semester)}`;

export function bacaPeriode(teks, bawaan) {
  const [tahunAkademik, semester] = typeof teks === 'string' ? teks.split('|') : [];
  if (/^\d{4}\/\d{4}$/.test(tahunAkademik ?? '') && ['GANJIL', 'GENAP'].includes(semester)) return { tahunAkademik, semester };
  return bawaan;
}

// Gabungkan periode aktif ke daftar (tanpa duplikat), urut terbaru dulu.
export function denganPeriodeAktif(daftar, aktif) {
  const ada = daftar.some((p) => kodePeriode(p) === kodePeriode(aktif));
  const semua = ada ? daftar : [aktif, ...daftar];
  return [...semua].sort((a, b) => kodePeriode(b).localeCompare(kodePeriode(a)));
}
