import MahasiswaManager from '@/components/features/mahasiswa/MahasiswaManager';
import { ambil, bacaHalaman, bacaUrutan, bilanganAman } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { SORT_MAHASISWA, daftarMahasiswa, opsiAngkatan } from '@/lib/repositories/mahasiswaRepository';

export const metadata = { title: 'Mahasiswa' };

export default async function Page({ searchParams }) {
  await wajibHalaman('ADMIN');
  const sp = await searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const { sort, order } = bacaUrutan(sp, SORT_MAHASISWA, 'nim');
  const [{ data, total }, angkatan] = await Promise.all([
    daftarMahasiswa({
      q: ambil(sp, 'q'),
      programStudi: ambil(sp, 'programStudi'),
      angkatan: bilanganAman(sp, 'angkatan', { min: 2000, max: 2100 }),
      status: ambil(sp, 'status'),
      sort,
      order,
      limit,
      offset,
    }),
    opsiAngkatan(),
  ]);
  kembaliBilaMelampaui({ data, page, path: '/admin/mahasiswa', sp });
  return <MahasiswaManager data={data} page={page} limit={limit} total={total} opsiAngkatan={angkatan} />;
}