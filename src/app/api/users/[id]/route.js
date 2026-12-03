import bcrypt from 'bcryptjs';
import { idDariParams, tidakDitemukan, tidakValid } from '@/lib/api/params';
import { ApiError, bacaJson, handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';
import { ubahAkun } from '@/lib/repositories/userRepository';
import { cekPasswordBaru } from '@/lib/validation/auth';

// FR-013: aktif/nonaktif dan reset password. Admin tidak dapat menonaktifkan akunnya sendiri.
export const PATCH = handler(async (request, { params }) => {
  const admin = await wajibRole('ADMIN');
  const id = idDariParams((await params).id);
  const body = await bacaJson(request);
  const adaStatus = Object.hasOwn(body, 'isActive');
  const adaPassword = Object.hasOwn(body, 'passwordBaru');
  if (!adaStatus && !adaPassword) throw new ApiError(400, 'VALIDATION_ERROR', 'Tidak ada perubahan yang dikirim.');

  const fields = {};
  if (adaStatus && typeof body.isActive !== 'boolean') fields.isActive = 'Status akun tidak valid.';
  const passwordBaru = adaPassword ? cekPasswordBaru(body, fields) : null;
  if (Object.keys(fields).length) throw tidakValid(fields);
  if (adaStatus && body.isActive === false && id === admin.id) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Anda tidak dapat menonaktifkan akun sendiri.');
  }

  const akun = await ubahAkun(id, {
    isActive: adaStatus ? body.isActive : null,
    passwordHash: passwordBaru ? await bcrypt.hash(passwordBaru, 10) : null,
  });
  if (!akun) throw tidakDitemukan('Akun tidak ditemukan.');
  return ok(akun);
});
