export const ROLE = { ADMIN: 'ADMIN', DOSEN: 'DOSEN', MAHASISWA: 'MAHASISWA' };

export const BERANDA = { ADMIN: '/admin', DOSEN: '/dosen', MAHASISWA: '/mahasiswa' };

export const LABEL_ROLE = { ADMIN: 'Admin', DOSEN: 'Dosen', MAHASISWA: 'Mahasiswa' };

// Role pemilik sebuah path halaman; null berarti halaman bersama.
export function rolePemilikPath(pathname) {
  for (const [role, awalan] of Object.entries(BERANDA)) {
    if (pathname === awalan || pathname.startsWith(`${awalan}/`)) return role;
  }
  return null;
}

// Halaman pertama setelah login. Mahasiswa mendarat di beranda personal; role lain langsung ke dashboard.
export const HALAMAN_AWAL = { ADMIN: '/admin', DOSEN: '/dosen', MAHASISWA: '/' };

// Tujuan setelah login: hanya path internal yang boleh diakses role tersebut.
export function tujuanSetelahLogin(role, next) {
  if (typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) {
    return HALAMAN_AWAL[role];
  }
  const pathname = next.split(/[?#]/)[0];
  const pemilik = rolePemilikPath(pathname);
  if (pemilik === role || pathname === '/profil') return next;
  return HALAMAN_AWAL[role];
}