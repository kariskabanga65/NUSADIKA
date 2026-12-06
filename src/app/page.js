import BerandaMahasiswa from '@/components/features/landing/BerandaMahasiswa';
import LandingPage from '@/components/features/landing/LandingPage';
import { penggunaSaatIni } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { labelPeriode } from '@/lib/periode';
import { dashboardMahasiswa, mataKuliahPeriode } from '@/lib/repositories/dashboardRepository';
import { BERANDA } from '@/lib/roles';

export const metadata = { title: { absolute: 'NUSADIKA – Sistem Informasi Akademik Terintegrasi' } };

// Beranda. 
export default async function Beranda() {
  let user = null;
  try {
    user = await penggunaSaatIni();
  } catch {
    // Database tidak tersedia: tampilkan versi tamu agar beranda tetap terbuka.
  }
  const periode = periodeAktif();
  const label = labelPeriode(periode);

  if (user?.role === 'MAHASISWA' && user.profil) {
    try {
      const [data, mataKuliah] = await Promise.all([
        dashboardMahasiswa(user.profil.mahasiswaId, periode),
        mataKuliahPeriode(user.profil.mahasiswaId, periode),
      ]);
      return <BerandaMahasiswa profil={user.profil} akun={user} data={data} mataKuliah={mataKuliah} periode={label} />;
    } catch {
      // Gagal memuat ringkasan: tampilkan beranda biasa dengan tombol ke dashboard.
    }
  }
  return <LandingPage user={user} tujuan={user ? BERANDA[user.role] : '/login'} periode={label} />;
}