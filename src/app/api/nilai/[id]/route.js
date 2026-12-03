import { idDariParams } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { ubahNilai } from '@/lib/repositories/nilaiRepository';
import { validNilai } from '@/lib/validation/nilai';

export const PUT = handler(async (request, { params }) => {
  const user = await wajibRole('DOSEN');
  if (!user.profil) throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
  const id = idDariParams((await params).id);
  const { nilaiAngka } = await bacaJson(request);
  if (!validNilai(nilaiAngka)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Nilai harus 0–100, maks. 2 desimal.', { nilaiAngka: 'Nilai harus 0–100, maks. 2 desimal.' });
  }
  return ok(await ubahNilai(user.profil.dosenId, id, nilaiAngka));
});
