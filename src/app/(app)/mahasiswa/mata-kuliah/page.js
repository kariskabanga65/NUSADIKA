import KatalogMataKuliah from '@/components/features/mata-kuliah/KatalogMataKuliah';
import { ambil, bacaHalaman, bilanganAman } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { daftarMataKuliah, mataKuliahDiKrs } from '@/lib/repositories/mataKuliahRepository';

export const metadata = { title: 'Mata Kuliah' };

export default async function Page({ searchParams }) {
  const user = await wajibHalaman('MAHASISWA');
  const sp = await searchParams;
  const { page } = bacaHalaman(sp);
  const limit = 12;
  const [{ data, total }, diKrs] = await Promise.all([
    daftarMataKuliah({
      q: ambil(sp, 'q'),
      semester: bilanganAman(sp, 'semester', { min: 1, max: 8 }),
      sort: 'kode',
      limit,
      offset: (page - 1) * limit,
    }),
    user.profil ? mataKuliahDiKrs(user.profil.mahasiswaId, periodeAktif()) : [],
  ]);
  kembaliBilaMelampaui({ data, page, path: '/mahasiswa/mata-kuliah', sp });
  return <KatalogMataKuliah data={data} page={page} limit={limit} total={total} diKrs={diKrs} />;
}