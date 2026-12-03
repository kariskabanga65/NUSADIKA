import { idDariParams } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { STATUS_KRS, detailKrs, ubahStatusKrs } from '@/lib/repositories/krsRepository';

// Mahasiswa: DRAFT→DIAJUKAN, DITOLAK→DRAFT. Admin: DIAJUKAN→DISETUJUI/DITOLAK (BR-015).
export const PATCH = handler(async (request, { params }) => {
  const user = await wajibRole('ADMIN', 'MAHASISWA');
  const id = idDariParams((await params).id);
  const body = await bacaJson(request);
  if (!STATUS_KRS.includes(body.status)) throw new ApiError(400, 'VALIDATION_ERROR', 'Status tidak valid.');
  const catatan = typeof body.catatan === 'string' ? body.catatan.trim() : '';
  if (catatan.length > 500) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Catatan maksimal 500 karakter.', { catatan: 'Catatan maksimal 500 karakter.' });
  }
  await ubahStatusKrs(id, user, body.status, catatan);
  return ok(await detailKrs(id));
});
