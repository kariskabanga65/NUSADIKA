// Dipakai oleh proxy dan server: jangan impor modul database di sini.
import { SignJWT, jwtVerify } from 'jose';
import { DURASI_SESI_DETIK } from '@/lib/config';

export const NAMA_COOKIE = 'nusadika_sesi';

function kunci() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET belum diatur atau kurang dari 32 karakter');
  }
  return new TextEncoder().encode(secret);
}

export function buatToken({ id, role }) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(id))
    .setIssuedAt()
    .setExpirationTime(`${DURASI_SESI_DETIK}s`)
    .sign(kunci());
}

export async function bacaToken(token) {
  if (!token) return null;
  const secret = kunci();
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return { userId: Number(payload.sub), role: payload.role };
  } catch {
    return null;
  }
}
