import { ShieldAlert } from 'lucide-react';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { wajibHalaman } from '@/lib/auth/session';
import { BERANDA } from '@/lib/roles';

export const metadata = { title: 'Akses ditolak' };

export default async function AksesDitolak() {
  const user = await wajibHalaman();
  return (
    <EmptyState
      icon={ShieldAlert}
      code="403"
      headingLevel="h1"
      title="Akses ditolak"
      description="Halaman ini tidak tersedia untuk peran Anda."
      action={<Button href={BERANDA[user.role]}>Kembali ke Dashboard</Button>}
    />
  );
}
