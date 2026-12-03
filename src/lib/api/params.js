// Parameter daftar (PRD §12.1): ?page=&limit=&q=&sort=&order=. Dipakai Route Handler
// (URLSearchParams) dan halaman server (objek searchParams).
import { BARIS_PER_HALAMAN } from '@/lib/config';
import { ApiError } from './response';

export function ambil(sumber, nama) {
  const v = typeof sumber?.get === 'function' ? sumber.get(nama) : sumber?.[nama];
  const s = Array.isArray(v) ? v[0] : v;
  return typeof s === 'string' ? s.trim() : '';
}

export function bacaHalaman(sumber) {
  const page = Math.max(1, Number.parseInt(ambil(sumber, 'page'), 10) || 1);
  const limitMentah = Number.parseInt(ambil(sumber, 'limit'), 10);
  const limit = Number.isInteger(limitMentah) && limitMentah > 0 ? Math.min(limitMentah, 100) : BARIS_PER_HALAMAN;
  return { page, limit, offset: (page - 1) * limit };
}

// Kolom sort dipilih dari whitelist (NFR-001).
export function bacaUrutan(sumber, whitelist, bawaan) {
  const sort = ambil(sumber, 'sort');
  const order = ambil(sumber, 'order').toLowerCase() === 'desc' ? 'desc' : 'asc';
  return { sort: Object.hasOwn(whitelist, sort) ? sort : bawaan, order };
}

export function bacaBilangan(sumber, nama, { min, max } = {}) {
  const s = ambil(sumber, nama);
  if (!s) return null;
  const n = Number(s);
  if (!Number.isInteger(n) || (min !== undefined && n < min) || (max !== undefined && n > max)) {
    throw new ApiError(400, 'VALIDATION_ERROR', `Parameter ${nama} tidak valid.`);
  }
  return n;
}

// Untuk halaman server: parameter tidak valid diabaikan, bukan menampilkan error.
export function bilanganAman(sumber, nama, batas) {
  try {
    return bacaBilangan(sumber, nama, batas);
  } catch {
    return null;
  }
}

export function idDariParams(nilai) {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1) throw new ApiError(404, 'NOT_FOUND', 'Data tidak ditemukan.');
  return id;
}

export const tidakDitemukan = (pesan = 'Data tidak ditemukan.') => new ApiError(404, 'NOT_FOUND', pesan);
export const konflik = (pesan, fields) => new ApiError(409, 'CONFLICT', pesan, fields);
export const tidakValid = (fields) => new ApiError(400, 'VALIDATION_ERROR', 'Periksa kembali isian Anda.', fields);
