import { idDariParams, tidakDitemukan, tidakValid } from '@/lib/api/params';
import { bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { detailMataKuliah, hapusMataKuliah, ubahMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { validasiMataKuliah } from '@/lib/validation/master';

export const GET = handler(async (_request, { params }) => {
  await wajibRole('ADMIN', 'DOSEN', 'MAHASISWA');
  const data = await detailMataKuliah(idDariParams((await params).id));
  if (!data) throw tidakDitemukan('Mata kuliah tidak ditemukan.');
  return ok(data);
});

export const PUT = handler(async (request, { params }) => {
  await wajibRole('ADMIN');
  const id = idDariParams((await params).id);
  const { data, fields } = validasiMataKuliah(await bacaJson(request));
  if (fields) throw tidakValid(fields);
  return ok(await ubahMataKuliah(id, data));
});

export const DELETE = handler(async (_request, { params }) => {
  await wajibRole('ADMIN');
  return ok(await hapusMataKuliah(idDariParams((await params).id)));
});
