import { ambil, tidakDitemukan } from '@/lib/api/params';
import { ApiError, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { JENIS_LAPORAN, filterLaporan } from '@/lib/laporan';
import { jalankanLaporan } from '@/lib/repositories/laporanRepository';

// GET /api/laporan/{mahasiswa|mata-kuliah|krs|nilai} (PRD #32–35).
// Admin untuk semua; Dosen hanya laporan nilai, otomatis dibatasi pada MK yang diampu.
export const GET = handler(async (request, { params }) => {
  const { jenis } = await params;
  if (!JENIS_LAPORAN.some((j) => j.jenis === jenis)) throw tidakDitemukan('Jenis laporan tidak dikenal.');
  const user = await wajibRole(...(jenis === 'nilai' ? ['ADMIN', 'DOSEN'] : ['ADMIN']));
  if (user.role === 'DOSEN' && !user.profil) throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');

  const sp = request.nextUrl.searchParams;
  const tahunAkademik = ambil(sp, 'tahunAkademik');
  const semester = ambil(sp, 'semester');
  const periode = tahunAkademik || semester ? { tahunAkademik, semester } : null;
  const filter = filterLaporan(jenis, (n) => ambil(sp, n), periode);
  const data = await jalankanLaporan(jenis, filter, { dosenId: user.role === 'DOSEN' ? user.profil.dosenId : undefined });
  return ok(data, { meta: { filter } });
});
