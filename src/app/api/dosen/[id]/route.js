import { idDariParams, tidakDitemukan, tidakValid } from '@/lib/api/params';
import { bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { detailDosen, hapusDosen, ubahDosen } from '@/lib/repositories/dosenRepository';
import { validasiDosen } from '@/lib/validation/master';

export const GET = handler(async (_request, { params }) => {
  await wajibRole('ADMIN');
  const data = await detailDosen(idDariParams((await params).id));
  if (!data) throw tidakDitemukan('Dosen tidak ditemukan.');
  return ok(data);
});

export const PUT = handler(async (request, { params }) => {
  await wajibRole('ADMIN');
  const id = idDariParams((await params).id);
  const { data, fields } = validasiDosen(await bacaJson(request));
  if (fields) throw tidakValid(fields);
  return ok(await ubahDosen(id, data));
});

export const DELETE = handler(async (_request, { params }) => {
  await wajibRole('ADMIN');
  return ok(await hapusDosen(idDariParams((await params).id)));
});
