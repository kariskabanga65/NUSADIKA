import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import LoginForm from '@/components/features/LoginForm';
import Logo from '@/components/layout/Logo';
import Card from '@/components/ui/Card';
import { penggunaSaatIni } from '@/lib/auth/session';
import { PILAR, SUBJUDUL, TAGLINE } from '@/lib/config';
import { tujuanSetelahLogin } from '@/lib/roles';

export const metadata = { title: 'Masuk' };

// Elemen masuk berurutan seperti hero beranda; jeda diatur lewat animation-delay.
const muncul = (ms, kelas = '') => ({ className: `anim-muncul ${kelas}`, style: { animationDelay: `${ms}ms` } });

export default async function LoginPage({ searchParams }) {
  const { next, pesan } = await searchParams;
  const user = await penggunaSaatIni();
  if (user) redirect(tujuanSetelahLogin(user.role, next));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <section className="latar-navy relative hidden bg-navy-900 text-ivory md:flex md:h-40 md:flex-col md:justify-center md:px-8 lg:h-auto lg:px-16">
        <p {...muncul(0, 'font-serif text-[32px]/10 font-semibold tracking-[0.18em] lg:text-[40px]/12')}>NUSADIKA</p>
        <p {...muncul(120, 'mt-1 text-xs font-semibold uppercase tracking-[0.24em] text-gold')}>{SUBJUDUL}</p>
        <p {...muncul(240, 'mt-3 font-medium text-navy-200')}>{TAGLINE}</p>
        <p {...muncul(360, 'mt-6 hidden max-w-sm text-navy-200 lg:block')}>
          Sistem Informasi Akademik Terintegrasi untuk Admin, Dosen, dan Mahasiswa: data mahasiswa, mata kuliah, KRS, dan nilai dalam satu platform.
        </p>
        <p {...muncul(480, 'mt-8 hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-300 lg:block')}>{PILAR.join(' · ')}</p>
        <div className="absolute bottom-12 left-16 hidden space-y-2 lg:block" aria-hidden>
          <div className="anim-garis h-px w-48 bg-gold" style={{ animationDelay: '500ms' }} />
          <div className="anim-garis h-px w-32 bg-gold" style={{ animationDelay: '620ms' }} />
          <div className="anim-garis h-px w-16 bg-gold" style={{ animationDelay: '740ms' }} />
        </div>
      </section>
      <main className="flex flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 md:hidden">
          <Logo />
        </div>
        <div {...muncul(100, 'mb-4 w-full max-w-100')}>
          <Link href="/" className="group inline-flex items-center gap-1 text-[13px] font-medium text-slate transition-colors hover:text-navy-900">
            <ArrowLeft size={16} className="transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
            Kembali ke beranda
          </Link>
        </div>
        <div {...muncul(200, 'w-full max-w-100')}>
        <Card className="p-6 md:p-8">
          <div className="mb-6 hidden md:block">
            <Logo ringkas />
          </div>
          <h1 className="font-serif text-2xl/8 font-semibold">Masuk ke NUSADIKA</h1>
          <p className="mb-6 mt-2 text-slate">Gunakan akun yang diberikan bagian akademik.</p>
          <LoginForm next={typeof next === 'string' ? next : null} sesiBerakhir={pesan === 'sesi'} />
          <p className="mt-6 text-center text-xs text-slate">Lupa password? Hubungi bagian akademik untuk reset.</p>
        </Card>
        </div>
      </main>
    </div>
  );
}
