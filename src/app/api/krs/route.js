import { ambil, bacaHalaman } from '@/lib/api/params';
import { ApiError, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { STATUS_KRS, buatKrs, daftarKrs, detailKrs } from '@/lib/repositories/krsRepository';

function pilihan(v, daftar) {
  if (v && !daftar.includes(v)) throw new ApiError(400, 'VALIDATION_ERROR', 'Parameter tidak valid.');
  return v;
}

// Admin: semua KRS dengan filter. Mahasiswa: hanya miliknya (mahasiswaId dari sesi).
export const GET = handler(async (request) => {
  const user = await wajibRole('ADMIN', 'MAHASISWA');
  const sp = request.nextUrl.searchParams;
  const { page, limit, offset } = bacaHalaman(sp);
  const admin = user.role === 'ADMIN';
  if (!admin && !user.profil) throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
  const { data, total } = await daftarKrs({
    mahasiswaId: admin ? null : user.profil.mahasiswaId,
    tahunAkademik: ambil(sp, 'tahunAkademik'),
    semester: pilihan(ambil(sp, 'semester'), ['GANJIL', 'GENAP']),
    status: admin ? pilihan(ambil(sp, 'status'), STATUS_KRS) : null,
    programStudi: admin ? ambil(sp, 'programStudi') : null,
    q: admin ? ambil(sp, 'q') : null,
    limit,
    offset,
  });
  return ok(data, { meta: { page, limit, total } });
});

// Membuat KRS DRAFT periode aktif untuk mahasiswa sesi.
export const POST = handler(async () => {
  const user = await wajibRole('MAHASISWA');
  if (!user.profil) throw new ApiError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk tindakan ini.');
  const id = await buatKrs(user.profil.mahasiswaId, periodeAktif());
  return ok(await detailKrs(id), { status: 201 });
});
