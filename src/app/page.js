import LandingPage from '@/components/features/landing/LandingPage';
import { penggunaSaatIni } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { labelPeriode } from '@/lib/periode';
import { BERANDA } from '@/lib/roles';

export const metadata = { title: { absolute: 'NUSADIKA – Sistem Informasi Akademik Terintegrasi' } };

// Beranda publik. Pengguna yang sudah masuk tetap melihat halaman ini, dengan tombol ke dashboard.
export default async function Beranda() {
  let user = null;
  try {
    user = await penggunaSaatIni();
  } catch {
    // Database tidak tersedia: tampilkan versi tamu agar beranda tetap terbuka.
  }
  return <LandingPage user={user} tujuan={user ? BERANDA[user.role] : '/login'} periode={labelPeriode(periodeAktif())} />;
}
