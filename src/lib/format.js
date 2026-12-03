import { ZONA_WAKTU } from './config';

const fmtTanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: ZONA_WAKTU });
const fmtAngka = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const tanggal = (v) => (v ? fmtTanggal.format(new Date(v)) : '—');
export const angka2 = (v) => (v === null || v === undefined ? '—' : fmtAngka.format(v));
export const labelSemesterAkademik = (s) => (s === 'GENAP' ? 'Genap' : 'Ganjil');
