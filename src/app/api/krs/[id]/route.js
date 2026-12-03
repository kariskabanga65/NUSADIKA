import { idDariParams, tidakDitemukan } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { detailKrs, simpanIsiKrs } from '@/lib/repositories/krsRepository';

const dilarang = () => new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');

// Admin: semua. Mahasiswa: milik sendiri. Dosen: hanya baris MK yang diampu (FR-035).
export const GET = handler(async (_request, { params }) => {
  const user = await wajibRole('ADMIN', 'MAHASISWA', 'DOSEN');
  const id = idDariParams((await params).id);
  const dosenId = user.role === 'DOSEN' ? user.profil?.dosenId ?? -1 : null;
  const data = await detailKrs(id, { dosenId });
  if (!data) throw tidakDitemukan('KRS tidak ditemukan.');
  if (user.role === 'MAHASISWA' && data.mahasiswa.id !== user.profil?.mahasiswaId) throw dilarang();
  if (user.role === 'DOSEN' && data.detail.length === 0) throw dilarang();
  return ok(data);
});

// Mengganti daftar mata kuliah KRS DRAFT milik sendiri.
export const PUT = handler(async (request, { params }) => {
  const user = await wajibRole('MAHASISWA');
  const id = idDariParams((await params).id);
  const { mataKuliahIds } = await bacaJson(request);
  if (!Array.isArray(mataKuliahIds) || !mataKuliahIds.every((v) => Number.isInteger(v) && v > 0)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Daftar mata kuliah tidak valid.');
  }
  if (!user.profil) throw dilarang();
  await simpanIsiKrs(id, user.profil.mahasiswaId, mataKuliahIds);
  return ok(await detailKrs(id));
});
