import UserManager from '@/components/features/users/UserManager';
import { ambil, bacaHalaman, bacaUrutan } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { daftarUser } from '@/lib/repositories/userRepository';
import { ROLE } from '@/lib/roles';

export const metadata = { title: 'Pengguna' };

// P-18 Manajemen Pengguna (FR-012–FR-013).
export default async function Page({ searchParams }) {
  const user = await wajibHalaman('ADMIN');
  const sp = await searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const role = ambil(sp, 'role');
  const aktif = ambil(sp, 'aktif');
  const { data, total } = await daftarUser({
    role: ROLE[role] ? role : null,
    aktif: aktif === 'true' ? true : aktif === 'false' ? false : null,
    q: ambil(sp, 'q'),
    ...bacaUrutan(sp, { email: 1, role: 1, dibuat: 1 }, 'email'),
    limit,
    offset,
  });
  kembaliBilaMelampaui({ data, page, path: '/admin/users', sp });
  return <UserManager data={data} page={page} limit={limit} total={total} userIdSaya={user.id} />;
}