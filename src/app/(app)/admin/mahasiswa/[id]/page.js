import { notFound } from 'next/navigation';
import DetailMahasiswa from '@/components/features/mahasiswa/DetailMahasiswa';
import { wajibHalaman } from '@/lib/auth/session';
import { detailMahasiswa, nilaiMahasiswa, riwayatKrsMahasiswa } from '@/lib/repositories/mahasiswaRepository';

export const metadata = { title: 'Detail Mahasiswa' };

export default async function Page({ params, searchParams }) {
  await wajibHalaman('ADMIN');
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const mahasiswa = await detailMahasiswa(id);
  if (!mahasiswa) notFound();
  const [krs, nilai] = await Promise.all([riwayatKrsMahasiswa(id), nilaiMahasiswa(id)]);
  const tab = (await searchParams).tab === 'nilai' ? 'nilai' : 'krs';
  return <DetailMahasiswa mahasiswa={mahasiswa} krs={krs} nilai={nilai} tab={tab} />;
}
