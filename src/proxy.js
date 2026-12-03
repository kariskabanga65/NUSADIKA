import { NextResponse } from 'next/server';
import { NAMA_COOKIE, bacaToken } from '@/lib/auth/token';
import { rolePemilikPath } from '@/lib/roles';

// Pemeriksaan awal berbasis token. Pemeriksaan akun di database tetap dilakukan
// layout halaman dan setiap Route Handler (PRD §5.4).
export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const pemilik = rolePemilikPath(pathname);
  const terlindungi = pemilik || pathname === '/profil' || pathname === '/403';
  if (!terlindungi) return NextResponse.next();

  const sesi = await bacaToken(request.cookies.get(NAMA_COOKIE)?.value);
  if (!sesi) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname + search);
    if (request.cookies.has(NAMA_COOKIE)) url.searchParams.set('pesan', 'sesi');
    return NextResponse.redirect(url);
  }
  if (pemilik && pemilik !== sesi.role) {
    return NextResponse.redirect(new URL('/403', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
