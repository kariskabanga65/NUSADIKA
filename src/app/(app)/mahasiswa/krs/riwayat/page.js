import RiwayatKrs from '@/components/features/krs/RiwayatKrs';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { daftarKrs, detailKrs } from '@/lib/repositories/krsRepository';

export const metadata = { title: 'Riwayat KRS' };

export default async function Page() {
  const user = await wajibHalaman('MAHASISWA');
  const mahasiswaId = user.profil?.mahasiswaId;
  const { data } = mahasiswaId ? await daftarKrs({ mahasiswaId, limit: 100, offset: 0 }) : { data: [] };
  const daftar = await Promise.all(data.map((k) => detailKrs(k.id)));
  return <RiwayatKrs daftar={daftar} periodeAktif={periodeAktif()} bolehIsi={user.profil?.status === 'AKTIF'} />;
}
