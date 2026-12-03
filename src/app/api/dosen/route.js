import { ambil, bacaHalaman, bacaUrutan, tidakValid } from '@/lib/api/params';
import { bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { SORT_DOSEN, daftarDosen, opsiDosen, tambahDosen } from '@/lib/repositories/dosenRepository';
import { validasiDosen } from '@/lib/validation/master';

// ?semua=1 mengembalikan seluruh dosen (id, nidn, nama) untuk pilihan dosen pengampu.
export const GET = handler(async (request) => {
  await wajibRole('ADMIN');
  const sp = request.nextUrl.searchParams;
  if (ambil(sp, 'semua') === '1') return ok(await opsiDosen());
  const { page, limit, offset } = bacaHalaman(sp);
  const { sort, order } = bacaUrutan(sp, SORT_DOSEN, 'nama');
  const { data, total } = await daftarDosen({ q: ambil(sp, 'q'), sort, order, limit, offset });
  return ok(data, { meta: { page, limit, total } });
});

export const POST = handler(async (request) => {
  await wajibRole('ADMIN');
  const { data, fields } = validasiDosen(await bacaJson(request), { denganPassword: true });
  if (fields) throw tidakValid(fields);
  return ok(await tambahDosen(data), { status: 201 });
});
