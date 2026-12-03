import { notFound, redirect } from 'next/navigation';
import GradeTable from '@/components/features/nilai/GradeTable';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { bacaPeriode, denganPeriodeAktif, kodePeriode, labelPeriode } from '@/lib/periode';
import { detailMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { periodeMataKuliah, pesertaMataKuliah } from '@/lib/repositories/nilaiRepository';

export const metadata = { title: 'Peserta & Nilai' };

// P-22: hanya dosen pengampu; MK lain → 403.
export default async function Page({ params, searchParams }) {
  const user = await wajibHalaman('DOSEN');
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const mataKuliah = await detailMataKuliah(id);
  if (!mataKuliah) notFound();
  if (mataKuliah.dosen.id !== user.profil?.dosenId) redirect('/403');

  const aktif = periodeAktif();
  const periode = bacaPeriode((await searchParams).periode, aktif);
  const opsi = denganPeriodeAktif(await periodeMataKuliah(id), aktif);
  const { peserta, ringkasan } = await pesertaMataKuliah(id, periode);

  return (
    <GradeTable
      key={kodePeriode(periode)}
      mataKuliah={mataKuliah}
      peserta={peserta}
      ringkasan={ringkasan}
      periode={kodePeriode(periode)}
      opsiPeriode={opsi.map((p) => ({ value: kodePeriode(p), label: labelPeriode(p) }))}
    />
  );
}
