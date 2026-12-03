import { ApiError, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { dashboardAdmin, dashboardDosen, dashboardMahasiswa } from '@/lib/repositories/dashboardRepository';

// Isi dashboard sesuai role sesi (FR-009–FR-011). Data dosen/mahasiswa selalu dari sesi.
export const GET = handler(async () => {
  const user = await wajibRole('ADMIN', 'DOSEN', 'MAHASISWA');
  const periode = periodeAktif();
  if (user.role === 'ADMIN') return ok({ periode, ...(await dashboardAdmin(periode)) });
  if (!user.profil) throw new ApiError(403, 'FORBIDDEN', 'Profil akun tidak ditemukan.');
  if (user.role === 'DOSEN') return ok({ periode, ...(await dashboardDosen(user.profil.dosenId, periode)) });
  return ok({ periode, profil: user.profil, ...(await dashboardMahasiswa(user.profil.mahasiswaId, periode)) });
});
