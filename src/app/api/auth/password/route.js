import bcrypt from 'bcryptjs';
import { tidakValid } from '@/lib/api/params';
import { bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { ambilHashPassword, ubahAkun } from '@/lib/repositories/userRepository';
import { validasiGantiPassword } from '@/lib/validation/auth';

// FR-008: ganti password sendiri; password lama wajib cocok.
export const PUT = handler(async (request) => {
  const user = await wajibRole();
  const { data, fields } = validasiGantiPassword(await bacaJson(request));
  if (fields) throw tidakValid(fields);
  const hash = await ambilHashPassword(user.id);
  if (!hash || !(await bcrypt.compare(data.passwordLama, hash))) {
    throw tidakValid({ passwordLama: 'Password lama tidak sesuai.' });
  }
  await ubahAkun(user.id, { passwordHash: await bcrypt.hash(data.passwordBaru, 10) });
  return ok({ pesan: 'Password berhasil diganti.' });
});
