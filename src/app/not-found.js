import { Compass } from 'lucide-react';
import Shell from '@/components/layout/Shell';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { penggunaSaatIni } from '@/lib/auth/session';
import { BERANDA } from '@/lib/roles';

export const metadata = { title: 'Halaman tidak ditemukan' };

export default async function TidakDitemukan() {
  const user = await penggunaSaatIni();
  const isi = (
    <EmptyState
      icon={Compass}
      code="404"
      headingLevel="h1"
      title="Halaman tidak ditemukan"
      description="Alamat yang Anda buka tidak tersedia atau sudah dipindahkan."
      action={<Button href={user ? BERANDA[user.role] : '/login'}>{user ? 'Kembali ke Dashboard' : 'Ke Halaman Masuk'}</Button>}
    />
  );
  if (user) return <Shell user={user}>{isi}</Shell>;
  return <main className="grid min-h-dvh place-items-center">{isi}</main>;
}
