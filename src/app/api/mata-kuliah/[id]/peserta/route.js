import { ambil, idDariParams, tidakDitemukan } from '@/lib/api/params';
import { ApiError, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { detailMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { pesertaMataKuliah } from '@/lib/repositories/nilaiRepository';

// Admin; Dosen hanya bila pengampu (FR-041 AC-3).
export const GET = handler(async (request, { params }) => {
  const user = await wajibRole('ADMIN', 'DOSEN');
  const id = idDariParams((await params).id);
  const mataKuliah = await detailMataKuliah(id);
  if (!mataKuliah) throw tidakDitemukan('Mata kuliah tidak ditemukan.');
  if (user.role === 'DOSEN' && mataKuliah.dosen.id !== user.profil?.dosenId) {
    throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
  }
  const sp = request.nextUrl.searchParams;
  const aktif = periodeAktif();
  const semester = ambil(sp, 'semester') || aktif.semester;
  if (!['GANJIL', 'GENAP'].includes(semester)) throw new ApiError(400, 'VALIDATION_ERROR', 'Parameter semester tidak valid.');
  const periode = { tahunAkademik: ambil(sp, 'tahunAkademik') || aktif.tahunAkademik, semester };
  return ok({ mataKuliah, ...(await pesertaMataKuliah(id, periode)) });
});
