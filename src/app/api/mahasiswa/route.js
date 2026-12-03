import { ambil, bacaBilangan, bacaHalaman, bacaUrutan, tidakValid } from '@/lib/api/params';
import { bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { SORT_MAHASISWA, daftarMahasiswa, tambahMahasiswa } from '@/lib/repositories/mahasiswaRepository';
import { validasiMahasiswa } from '@/lib/validation/master';

export const GET = handler(async (request) => {
  await wajibRole('ADMIN');
  const sp = request.nextUrl.searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const { sort, order } = bacaUrutan(sp, SORT_MAHASISWA, 'nim');
  const { data, total } = await daftarMahasiswa({
    q: ambil(sp, 'q'),
    programStudi: ambil(sp, 'programStudi'),
    angkatan: bacaBilangan(sp, 'angkatan', { min: 2000, max: 2100 }),
    status: ambil(sp, 'status'),
    sort,
    order,
    limit,
    offset,
  });
  return ok(data, { meta: { page, limit, total } });
});

export const POST = handler(async (request) => {
  await wajibRole('ADMIN');
  const { data, fields } = validasiMahasiswa(await bacaJson(request), { denganPassword: true });
  if (fields) throw tidakValid(fields);
  return ok(await tambahMahasiswa(data), { status: 201 });
});
