import { notFound } from 'next/navigation';
import ProsesKrs from '@/components/features/krs/ProsesKrs';
import { wajibHalaman } from '@/lib/auth/session';
import { detailKrs } from '@/lib/repositories/krsRepository';

export const metadata = { title: 'Proses KRS' };

export default async function Page({ params }) {
  await wajibHalaman('ADMIN');
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const krs = await detailKrs(id);
  if (!krs) notFound();
  return <ProsesKrs krs={krs} />;
}
