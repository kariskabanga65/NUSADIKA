import { periodeAktif } from '@/lib/config';
import AppShell from './AppShell';

export default function Shell({ user, children }) {
  const { tahunAkademik, semester } = periodeAktif();
  const periode = `${tahunAkademik} · ${semester === 'GENAP' ? 'Genap' : 'Ganjil'}`;
  // Hanya field yang diperlukan yang dikirim ke komponen klien.
  const { nama, email, role } = user;
  return (
    <AppShell user={{ nama, email, role }} periode={periode}>
      {children}
    </AppShell>
  );
}
