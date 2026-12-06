import MataKuliahManager from '@/components/features/mata-kuliah/MataKuliahManager';
import { ambil, bacaHalaman, bacaUrutan, bilanganAman } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { opsiDosen } from '@/lib/repositories/dosenRepository';
import { SORT_MATA_KULIAH, daftarMataKuliah } from '@/lib/repositories/mataKuliahRepository';

export const metadata = { title: 'Mata Kuliah' };

export default async function Page({ searchParams }) {
  await wajibHalaman('ADMIN');
  const sp = await searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const { sort, order } = bacaUrutan(sp, SORT_MATA_KULIAH, 'kode');
  const [{ data, total }, dosen] = await Promise.all([
    daftarMataKuliah({
      q: ambil(sp, 'q'),
      semester: bilanganAman(sp, 'semester', { min: 1, max: 8 }),
      dosenId: bilanganAman(sp, 'dosenId', { min: 1 }),
      sort,
      order,
      limit,
      offset,
    }),
    opsiDosen(),
  ]);
  kembaliBilaMelampaui({ data, page, path: '/admin/mata-kuliah', sp });
  return <MataKuliahManager data={data} page={page} limit={limit} total={total} dosen={dosen} />;
}