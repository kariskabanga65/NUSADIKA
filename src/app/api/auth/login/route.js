import bcrypt from 'bcryptjs';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { mulaiSesi } from '@/lib/auth/session';
import { cariProfil, cariUntukLogin } from '@/lib/repositories/userRepository';
import { validasiLogin } from '@/lib/validation/auth';

// Dibandingkan saat email tidak terdaftar agar waktu respons tidak membocorkan keberadaan akun.
const HASH_PALSU = bcrypt.hashSync('tidak-dipakai', 10);

export const POST = handler(async (request) => {
  const { data, fields } = validasiLogin(await bacaJson(request));
  if (fields) throw new ApiError(400, 'VALIDATION_ERROR', 'Periksa kembali isian Anda.', fields);

  const akun = await cariUntukLogin(data.email);
  const cocok = await bcrypt.compare(data.password, akun?.password_hash ?? HASH_PALSU);
  if (!akun || !cocok) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Email atau password salah.');
  }
  if (!akun.is_active) {
    throw new ApiError(403, 'FORBIDDEN', 'Akun Anda tidak aktif. Hubungi bagian akademik.');
  }

  await mulaiSesi(akun);
  const { id, email, role, nama } = await cariProfil(akun.id);
  return ok({ user: { id, email, role, nama } });
});
