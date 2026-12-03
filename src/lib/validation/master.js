// Validasi data master (design.md P-11, P-13, P-14). Dipakai bersama oleh form
// (klien) dan Route Handler (server); server tetap sumber kebenaran.
import { PANJANG_MIN_PASSWORD, PROGRAM_STUDI } from '@/lib/config';
import { normalisasiEmail } from './auth';

const POLA_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const STATUS_MAHASISWA = ['AKTIF', 'CUTI', 'LULUS', 'NONAKTIF'];
export const LABEL_STATUS_MAHASISWA = { AKTIF: 'Aktif', CUTI: 'Cuti', LULUS: 'Lulus', NONAKTIF: 'Nonaktif' };
export const ANGKATAN_MIN = 2000;

const teks = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');
const angka = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v));
const hasil = (data, fields) => ({ data, fields: Object.keys(fields).length ? fields : null });

function cekNama(nama, fields) {
  if (!nama) fields.nama = 'Nama wajib diisi.';
  else if (nama.length > 100) fields.nama = 'Nama maksimal 100 karakter.';
}

function cekEmail(email, fields) {
  if (!email) fields.email = 'Email wajib diisi.';
  else if (email.length > 100 || !POLA_EMAIL.test(email)) fields.email = 'Format email tidak valid.';
}

function cekPassword(input, fields) {
  const password = typeof input.password === 'string' ? input.password : '';
  const konfirmasi = typeof input.konfirmasiPassword === 'string' ? input.konfirmasiPassword : '';
  if (!password) fields.password = 'Password awal wajib diisi.';
  else if (password.length < PANJANG_MIN_PASSWORD) fields.password = `Password minimal ${PANJANG_MIN_PASSWORD} karakter.`;
  else if (password.length > 72) fields.password = 'Password maksimal 72 karakter.';
  if (password && konfirmasi !== password) fields.konfirmasiPassword = 'Konfirmasi password tidak sama.';
  return password;
}

// denganPassword: true untuk tambah data (password awal + konfirmasi).
export function validasiMahasiswa(input, { denganPassword = false } = {}) {
  const fields = {};
  const tahunIni = new Date().getFullYear();
  const data = {
    nim: teks(input.nim),
    nama: teks(input.nama),
    email: normalisasiEmail(input.email),
    programStudi: teks(input.programStudi),
    angkatan: angka(input.angkatan),
    status: teks(input.status) || 'AKTIF',
  };
  if (!data.nim) fields.nim = 'NIM wajib diisi.';
  else if (!/^[0-9]{8,12}$/.test(data.nim)) fields.nim = 'NIM berupa 8–12 digit angka.';
  cekNama(data.nama, fields);
  cekEmail(data.email, fields);
  if (!data.programStudi) fields.programStudi = 'Program studi wajib dipilih.';
  else if (!PROGRAM_STUDI.includes(data.programStudi)) fields.programStudi = 'Program studi tidak dikenal.';
  if (Number.isNaN(data.angkatan)) fields.angkatan = 'Angkatan wajib dipilih.';
  else if (!Number.isInteger(data.angkatan) || data.angkatan < ANGKATAN_MIN || data.angkatan > tahunIni) {
    fields.angkatan = `Angkatan antara ${ANGKATAN_MIN} dan ${tahunIni}.`;
  }
  if (!STATUS_MAHASISWA.includes(data.status)) fields.status = 'Status tidak valid.';
  if (denganPassword) data.password = cekPassword(input, fields);
  return hasil(data, fields);
}

export function validasiDosen(input, { denganPassword = false } = {}) {
  const fields = {};
  const data = { nidn: teks(input.nidn), nama: teks(input.nama), email: normalisasiEmail(input.email) };
  if (!data.nidn) fields.nidn = 'NIDN wajib diisi.';
  else if (!/^[0-9]{10}$/.test(data.nidn)) fields.nidn = 'NIDN berupa tepat 10 digit angka.';
  cekNama(data.nama, fields);
  cekEmail(data.email, fields);
  if (denganPassword) data.password = cekPassword(input, fields);
  return hasil(data, fields);
}

export function validasiMataKuliah(input) {
  const fields = {};
  const data = {
    kode: teks(input.kode).toUpperCase(),
    nama: teks(input.nama),
    sks: angka(input.sks),
    semester: angka(input.semester),
    dosenId: angka(input.dosenId),
  };
  if (!data.kode) fields.kode = 'Kode wajib diisi.';
  else if (!/^[A-Z]{2,4}[0-9]{3,4}$/.test(data.kode)) fields.kode = '2–4 huruf diikuti 3–4 angka, mis. INF301.';
  if (!data.nama) fields.nama = 'Nama mata kuliah wajib diisi.';
  else if (data.nama.length > 100) fields.nama = 'Nama maksimal 100 karakter.';
  if (Number.isNaN(data.sks)) fields.sks = 'SKS wajib diisi.';
  else if (!Number.isInteger(data.sks) || data.sks < 1 || data.sks > 6) fields.sks = 'SKS antara 1 dan 6.';
  if (Number.isNaN(data.semester)) fields.semester = 'Semester wajib dipilih.';
  else if (!Number.isInteger(data.semester) || data.semester < 1 || data.semester > 8) fields.semester = 'Semester antara 1 dan 8.';
  if (Number.isNaN(data.dosenId) || !Number.isInteger(data.dosenId) || data.dosenId < 1) fields.dosenId = 'Dosen pengampu wajib dipilih.';
  return hasil(data, fields);
}
