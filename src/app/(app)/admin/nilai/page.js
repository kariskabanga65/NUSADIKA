import DataNilaiAdmin from '@/components/features/nilai/DataNilaiAdmin';
import { ambil, bacaHalaman, bilanganAman } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { bacaPeriode, kodePeriode, labelPeriode } from '@/lib/periode';
import { opsiPeriode } from '@/lib/repositories/krsRepository';
import { daftarMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { daftarNilaiAdmin } from '@/lib/repositories/nilaiRepository';

export const metadata = { title: 'Data Nilai' };

export default async function Page({ searchParams }) {
  await wajibHalaman('ADMIN');
  const sp = await searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const periode = bacaPeriode(ambil(sp, 'periode'), null);
  const [{ data, total }, periodeList, { data: mk }] = await Promise.all([
    daftarNilaiAdmin({
      tahunAkademik: periode?.tahunAkademik,
      semester: periode?.semester,
      mataKuliahId: bilanganAman(sp, 'mataKuliahId', { min: 1 }),
      programStudi: ambil(sp, 'programStudi'),
      q: ambil(sp, 'q'),
      belumDinilai: ambil(sp, 'belumDinilai') === '1',
      limit,
      offset,
    }),
    opsiPeriode(),
    daftarMataKuliah({ sort: 'kode', limit: 500, offset: 0 }),
  ]);
  kembaliBilaMelampaui({ data, page, path: '/admin/nilai', sp });
  return (
    <DataNilaiAdmin
      data={data}
      page={page}
      limit={limit}
      total={total}
      opsiPeriode={periodeList.map((p) => ({ value: kodePeriode(p), label: labelPeriode(p) }))}
      opsiMataKuliah={mk.map((m) => ({ value: String(m.id), label: `${m.kode} ${m.nama}` }))}
    />
  );
}