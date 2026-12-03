import { ambil, bacaHalaman, bacaUrutan } from '@/lib/api/params';
import { ApiError, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { daftarUser } from '@/lib/repositories/userRepository';
import { ROLE } from '@/lib/roles';

const SORT_USER = { email: 1, role: 1, dibuat: 1 };

// FR-012: daftar akun, filter role/aktif, cari email atau nama. Tanpa hash password.
export const GET = handler(async (request) => {
  await wajibRole('ADMIN');
  const sp = request.nextUrl.searchParams;
  const role = ambil(sp, 'role');
  if (role && !ROLE[role]) throw new ApiError(400, 'VALIDATION_ERROR', 'Parameter role tidak valid.');
  const aktifTeks = ambil(sp, 'aktif');
  if (aktifTeks && !['true', 'false'].includes(aktifTeks)) throw new ApiError(400, 'VALIDATION_ERROR', 'Parameter aktif tidak valid.');
  const { page, limit, offset } = bacaHalaman(sp);
  const { data, total } = await daftarUser({
    role,
    aktif: aktifTeks ? aktifTeks === 'true' : null,
    q: ambil(sp, 'q'),
    ...bacaUrutan(sp, SORT_USER, 'email'),
    limit,
    offset,
  });
  return ok(data, { meta: { page, limit, total } });
});
