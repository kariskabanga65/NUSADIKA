import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DURASI_SESI_DETIK } from '@/lib/config';
import { cariProfil } from '@/lib/repositories/userRepository';
import { ApiError } from '@/lib/api/response';
import { NAMA_COOKIE, bacaToken, buatToken } from './token';

const opsiCookie = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export async function mulaiSesi(user) {
  const jar = await cookies();
  jar.set(NAMA_COOKIE, await buatToken(user), { ...opsiCookie, maxAge: DURASI_SESI_DETIK });
}

export async function akhiriSesi() {
  const jar = await cookies();
  jar.set(NAMA_COOKIE, '', { ...opsiCookie, maxAge: 0 });
}

// Akun diperiksa ulang di database agar akun yang dinonaktifkan langsung kehilangan akses.
export const penggunaSaatIni = cache(async () => {
  const jar = await cookies();
  const sesi = await bacaToken(jar.get(NAMA_COOKIE)?.value);
  if (!sesi) return null;
  const user = await cariProfil(sesi.userId);
  return user?.isActive ? user : null;
});

// Untuk Route Handler. Tanpa daftar role = semua pengguna yang login (default deny untuk lainnya).
export async function wajibRole(...roles) {
  const user = await penggunaSaatIni();
  if (!user) throw new ApiError(401, 'UNAUTHENTICATED', 'Sesi berakhir, silakan masuk kembali.');
  if (roles.length && !roles.includes(user.role)) {
    throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
  }
  return user;
}

// Untuk Server Component (halaman dan layout).
export async function wajibHalaman(...roles) {
  const user = await penggunaSaatIni();
  if (!user) redirect('/login?pesan=sesi');
  if (roles.length && !roles.includes(user.role)) redirect('/403');
  return user;
}
