import { ambil, bacaBilangan, bacaHalaman } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { detailMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { daftarNilaiAdmin, khsMahasiswa, pesertaMataKuliah, tambahNilai } from '@/lib/repositories/nilaiRepository';
import { validNilai } from '@/lib/validation/nilai';

const dilarang = () => new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');

// Scope sesuai role (PRD #29).
export const GET = handler(async (request) => {
  const user = await wajibRole('ADMIN', 'DOSEN', 'MAHASISWA');
  const sp = request.nextUrl.searchParams;

  if (user.role === 'MAHASISWA') {
    if (!user.profil) throw dilarang();
    return ok(await khsMahasiswa(user.profil.mahasiswaId));
  }

  if (user.role === 'DOSEN') {
    const mataKuliahId = bacaBilangan(sp, 'mataKuliahId', { min: 1 });
    if (!mataKuliahId) throw new ApiError(400, 'VALIDATION_ERROR', 'Parameter mataKuliahId wajib diisi.');
    const mk = await detailMataKuliah(mataKuliahId);
    if (!mk || mk.dosen.id !== user.profil?.dosenId) throw dilarang();
    const aktif = periodeAktif();
    return ok(await pesertaMataKuliah(mataKuliahId, {
      tahunAkademik: ambil(sp, 'tahunAkademik') || aktif.tahunAkademik,
      semester: ambil(sp, 'semester') || aktif.semester,
    }));
  }

  const { page, limit, offset } = bacaHalaman(sp);
  const { data, total } = await daftarNilaiAdmin({
    tahunAkademik: ambil(sp, 'tahunAkademik'),
    semester: ambil(sp, 'semester'),
    mataKuliahId: bacaBilangan(sp, 'mataKuliahId', { min: 1 }),
    programStudi: ambil(sp, 'programStudi'),
    q: ambil(sp, 'q'),
    belumDinilai: ambil(sp, 'belumDinilai') === '1',
    limit,
    offset,
  });
  return ok(data, { meta: { page, limit, total } });
});

// Input nilai tunggal/massal oleh dosen pengampu (PRD #30).
export const POST = handler(async (request) => {
  const user = await wajibRole('DOSEN');
  if (!user.profil) throw dilarang();
  const { items } = await bacaJson(request);
  if (!Array.isArray(items) || items.length === 0 || items.length > 200) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Daftar nilai tidak valid.');
  }
  const fields = {};
  const ids = new Set();
  for (const it of items) {
    const id = it?.detailKrsId;
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'VALIDATION_ERROR', 'detailKrsId tidak valid.');
    if (ids.has(id)) fields[id] = 'Peserta dikirim lebih dari sekali.';
    ids.add(id);
    if (!validNilai(it.nilaiAngka)) fields[id] = 'Nilai harus 0–100, maks. 2 desimal.';
  }
  if (Object.keys(fields).length) throw new ApiError(400, 'VALIDATION_ERROR', 'Periksa kembali nilai yang diisi.', fields);
  return ok(await tambahNilai(user.profil.dosenId, items), { status: 201 });
});
