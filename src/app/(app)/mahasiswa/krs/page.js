import KrsPlanner from '@/components/features/krs/KrsPlanner';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { labelSemesterAkademik } from '@/lib/format';
import { detailKrs, idKrsPeriode } from '@/lib/repositories/krsRepository';
import { daftarMataKuliah } from '@/lib/repositories/mataKuliahRepository';

export const metadata = { title: 'KRS Saya' };

export default async function Page() {
  const user = await wajibHalaman('MAHASISWA');
  const periode = periodeAktif();
  const mahasiswaId = user.profil?.mahasiswaId;
  const idKrs = mahasiswaId ? await idKrsPeriode(mahasiswaId, periode) : null;
  const [krs, { data: mataKuliah }] = await Promise.all([
    idKrs ? detailKrs(idKrs) : null,
    daftarMataKuliah({ sort: 'semester', limit: 500, offset: 0 }),
  ]);
  return (
    <KrsPlanner
      krs={krs}
      mataKuliah={mataKuliah}
      labelPeriode={`${periode.tahunAkademik} ${labelSemesterAkademik(periode.semester)}`}
      statusMahasiswa={user.profil?.status ?? 'NONAKTIF'}
    />
  );
}
