import DosenManager from '@/components/features/dosen/DosenManager';
import { ambil, bacaHalaman, bacaUrutan } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { SORT_DOSEN, daftarDosen } from '@/lib/repositories/dosenRepository';

export const metadata = { title: 'Dosen' };

export default async function Page({ searchParams }) {
  await wajibHalaman('ADMIN');
  const sp = await searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const { sort, order } = bacaUrutan(sp, SORT_DOSEN, 'nama');
  const { data, total } = await daftarDosen({ q: ambil(sp, 'q'), sort, order, limit, offset });
  kembaliBilaMelampaui({ data, page, path: '/admin/dosen', sp });
  return <DosenManager data={data} page={page} limit={limit} total={total} />;
}