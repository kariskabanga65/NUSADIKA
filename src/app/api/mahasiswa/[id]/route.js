import { idDariParams, tidakDitemukan, tidakValid } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { detailMahasiswa, hapusMahasiswa, ubahMahasiswa } from '@/lib/repositories/mahasiswaRepository';
import { validasiMahasiswa } from '@/lib/validation/master';

// Admin: siapa pun. Mahasiswa: hanya dirinya sendiri (FR-015, PRD #10).
export const GET = handler(async (_request, { params }) => {
  const user = await wajibRole('ADMIN', 'MAHASISWA');
  const id = idDariParams((await params).id);
  if (user.role === 'MAHASISWA' && user.profil?.mahasiswaId !== id) {
    throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
  }
  const data = await detailMahasiswa(id);
  if (!data) throw tidakDitemukan('Mahasiswa tidak ditemukan.');
  return ok(data);
});

export const PUT = handler(async (request, { params }) => {
  await wajibRole('ADMIN');
  const id = idDariParams((await params).id);
  const { data, fields } = validasiMahasiswa(await bacaJson(request));
  if (fields) throw tidakValid(fields);
  return ok(await ubahMahasiswa(id, data));
});

export const DELETE = handler(async (_request, { params }) => {
  await wajibRole('ADMIN');
  const id = idDariParams((await params).id);
  return ok(await hapusMahasiswa(id));
});
