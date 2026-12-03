import { handler, ok } from '@/lib/api/response';
import { akhiriSesi } from '@/lib/auth/session';

// Tanpa sesi tetap dianggap sukses (PRD §12.3 #2).
export const POST = handler(async () => {
  await akhiriSesi();
  return ok({ message: 'Anda telah keluar.' });
});
