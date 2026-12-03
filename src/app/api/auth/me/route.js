import { handler, ok } from '@/lib/api/response';
import { wajibRole } from '@/lib/auth/session';

export const GET = handler(async () => {
  const { id, email, role, nama, profil } = await wajibRole();
  return ok({ id, email, role, nama, profil });
});
