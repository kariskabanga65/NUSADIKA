import DaftarKrsAdmin from '@/components/features/krs/DaftarKrsAdmin';
import { ambil, bacaHalaman } from '@/lib/api/params';
import { kembaliBilaMelampaui } from '@/lib/api/halaman';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { STATUS_KRS, daftarKrs, hitungPerStatus, opsiPeriode } from '@/lib/repositories/krsRepository';

export const metadata = { title: 'KRS' };

export default async function Page({ searchParams }) {
  await wajibHalaman('ADMIN');
  const sp = await searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const aktif = periodeAktif();

  // Periode default = periode aktif; "SEMUA" = tanpa filter periode.
  const periodeParam = ambil(sp, 'periode');
  const periode = periodeParam === 'SEMUA' ? '' : periodeParam || `${aktif.tahunAkademik}|${aktif.semester}`;
  const [tahunAkademik, semester] = periode ? periode.split('|') : ['', ''];
  const filter = { tahunAkademik, semester, programStudi: ambil(sp, 'programStudi'), q: ambil(sp, 'q') };

  const hitungan = await hitungPerStatus(filter);
  const statusParam = ambil(sp, 'status');
  // Tab default: Diajukan bila ada KRS menunggu, selain itu Semua (design.md P-15).
  const status = statusParam === 'SEMUA' || STATUS_KRS.includes(statusParam) ? statusParam : hitungan.DIAJUKAN > 0 ? 'DIAJUKAN' : 'SEMUA';

  const [{ data, total }, periodeTersedia] = await Promise.all([
    daftarKrs({ ...filter, status: status === 'SEMUA' ? null : status, limit, offset }),
    opsiPeriode(),
  ]);
  kembaliBilaMelampaui({ data, page, path: '/admin/krs', sp });
  const adaAktif = periodeTersedia.some((p) => p.tahunAkademik === aktif.tahunAkademik && p.semester === aktif.semester);
  const opsi = adaAktif ? periodeTersedia : [aktif, ...periodeTersedia];

  return <DaftarKrsAdmin data={data} page={page} limit={limit} total={total} hitungan={hitungan} status={status} periode={periode} opsiPeriode={opsi} />;
}