import { ambil, bacaBilangan, bacaHalaman, bacaUrutan, tidakValid } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import {
  SORT_MATA_KULIAH,
  daftarMataKuliah,
  mataKuliahDiampu,
  tambahMataKuliah,
} from '@/lib/repositories/mataKuliahRepository';
import { validasiMataKuliah } from '@/lib/validation/master';

// Semua role (read-only untuk Dosen dan Mahasiswa). ?diampu=me khusus Dosen (FR-030).
export const GET = handler(async (request) => {
  const user = await wajibRole('ADMIN', 'DOSEN', 'MAHASISWA');
  const sp = request.nextUrl.searchParams;

  if (ambil(sp, 'diampu') === 'me') {
    if (user.role !== 'DOSEN' || !user.profil) {
      throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
    }
    return ok(await mataKuliahDiampu(user.profil.dosenId, periodeAktif()));
  }

  const { page, limit, offset } = bacaHalaman(sp);
  const { sort, order } = bacaUrutan(sp, SORT_MATA_KULIAH, 'kode');
  const { data, total } = await daftarMataKuliah({
    q: ambil(sp, 'q'),
    semester: bacaBilangan(sp, 'semester', { min: 1, max: 8 }),
    dosenId: bacaBilangan(sp, 'dosenId', { min: 1 }),
    sort,
    order,
    limit,
    offset,
  });
  return ok(data, { meta: { page, limit, total } });
});

export const POST = handler(async (request) => {
  await wajibRole('ADMIN');
  const { data, fields } = validasiMataKuliah(await bacaJson(request));
  if (fields) throw tidakValid(fields);
  return ok(await tambahMataKuliah(data), { status: 201 });
});
