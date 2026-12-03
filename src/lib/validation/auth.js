import { PANJANG_MIN_PASSWORD } from '@/lib/config';
// Dipakai bersama oleh form (klien) dan Route Handler (server).
const POLA_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function normalisasiEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function validasiLogin(input) {
  const email = normalisasiEmail(input.email);
  const password = typeof input.password === 'string' ? input.password : '';
  const fields = {};
  if (!email) fields.email = 'Email wajib diisi.';
  else if (email.length > 100 || !POLA_EMAIL.test(email)) fields.email = 'Format email tidak valid.';
  if (!password) fields.password = 'Password wajib diisi.';
  return { data: { email, password }, fields: Object.keys(fields).length ? fields : null };
}

// Password baru + konfirmasi (FR-008, FR-013). Batas 72 karakter mengikuti bcrypt.
export function cekPasswordBaru(input, fields, nama = 'passwordBaru') {
  const baru = typeof input[nama] === 'string' ? input[nama] : '';
  const konfirmasi = typeof input.konfirmasiPassword === 'string' ? input.konfirmasiPassword : '';
  if (!baru) fields[nama] = 'Password baru wajib diisi.';
  else if (baru.length < PANJANG_MIN_PASSWORD) fields[nama] = `Password minimal ${PANJANG_MIN_PASSWORD} karakter.`;
  else if (baru.length > 72) fields[nama] = 'Password maksimal 72 karakter.';
  if (baru && konfirmasi !== baru) fields.konfirmasiPassword = 'Konfirmasi password tidak sama.';
  return baru;
}

// PUT /api/auth/password: { passwordLama, passwordBaru, konfirmasiPassword }.
export function validasiGantiPassword(input) {
  const fields = {};
  const passwordLama = typeof input.passwordLama === 'string' ? input.passwordLama : '';
  if (!passwordLama) fields.passwordLama = 'Password lama wajib diisi.';
  const passwordBaru = cekPasswordBaru(input, fields);
  if (passwordLama && passwordBaru && passwordLama === passwordBaru && !fields.passwordBaru) {
    fields.passwordBaru = 'Password baru harus berbeda dari password lama.';
  }
  return { data: { passwordLama, passwordBaru }, fields: Object.keys(fields).length ? fields : null };
}
