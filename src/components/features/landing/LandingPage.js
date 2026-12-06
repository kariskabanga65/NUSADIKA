import Link from 'next/link';
import { ArrowRight, CalendarDays, CircleHelp, Gauge } from 'lucide-react';
import Logo from '@/components/layout/Logo';
import { MAKS_SKS, NAMA_LENGKAP, PILAR, SUBJUDUL, TAGLINE } from '@/lib/config';
import { Reveal } from './Gerak';
import HeaderLanding from './HeaderLanding';
import LayananInteraktif from './LayananInteraktif';
import Maskot3D from './Maskot3D';
import './landing.css';
import { ALUR, NAVIGASI, PERAN } from './konten';

const TOMBOL = 'inline-flex h-12 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-semibold transition-colors';

export function JudulSeksi({ eyebrow, judul, deskripsi, gelap = false }) {
  return (
    <Reveal className="max-w-2xl">
      <p className={`text-xs font-semibold uppercase tracking-[0.12em] ${gelap ? 'text-gold' : 'text-slate'}`}>{eyebrow}</p>
      <h2 className={`mt-2 font-serif text-2xl/8 font-semibold md:text-[28px]/9 ${gelap ? 'text-ivory' : 'text-navy-900'}`}>{judul}</h2>
      <div className="mt-3 h-0.5 w-8 origin-left scale-x-0 bg-gold transition-transform delay-300 duration-700 ease-out group-data-[tampil=true]/reveal:scale-x-100" aria-hidden />
      {deskripsi && <p className={`mt-4 ${gelap ? 'text-navy-200' : 'text-slate'}`}>{deskripsi}</p>}
    </Reveal>
  );
}

const JUDUL_HERO = 'Satu platform untuk seluruh perjalanan akademik.';

// Jeda animasi masuk elemen hero (ms).
const muncul = (ms, kelas = '') => ({ className: `nd-muncul ${kelas}`, style: { animationDelay: `${ms}ms` } });

function Hero({ tujuan, labelTujuan, sudahMasuk }) {
  const kata = JUDUL_HERO.split(' ');
  const setelahJudul = 150 + kata.length * 70;
  return (
    <section className="latar-navy relative isolate overflow-hidden bg-navy-900 text-ivory">
      <div aria-hidden className="nd-pola-kawung absolute inset-0 -z-10 opacity-[0.09]" />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-12 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
        <div>
          <p {...muncul(0)}>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">{SUBJUDUL}</span>
          </p>
          <h1 className="mt-4 font-serif text-[32px]/10 font-semibold md:text-6xl/[1.1]" aria-label={JUDUL_HERO}>
            {kata.map((k, i) => (
              <span key={i} aria-hidden>
                <span className="nd-kata" style={{ animationDelay: `${150 + i * 70}ms` }}>
                  {k}
                </span>{' '}
              </span>
            ))}
          </h1>
          <p {...muncul(setelahJudul, 'mt-4 text-base font-medium text-navy-200')}>
            {TAGLINE}
          </p>
          <div {...muncul(setelahJudul + 100)}>
            <p className="mt-6 max-w-xl text-navy-200">
              {NAMA_LENGKAP}. Data mahasiswa, mata kuliah, KRS, dan nilai terhubung dalam satu sistem untuk Admin, Dosen, dan Mahasiswa.
            </p>
          </div>
          <div {...muncul(setelahJudul + 200)}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={tujuan} className={`${TOMBOL} nd-kilau group bg-ivory text-navy-900 hover:bg-white`}>
                {labelTujuan}
                <ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <a href="#layanan" className={`${TOMBOL} border border-navy-700 text-ivory hover:border-navy-300/50 hover:bg-navy-800`}>
                Jelajahi layanan
              </a>
            </div>
            {!sudahMasuk && <p className="mt-4 text-xs text-navy-300">Gunakan akun yang diberikan bagian akademik.</p>}
          </div>
          <p {...muncul(setelahJudul + 300, 'mt-12 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-300')}>
            {PILAR.join(' · ')}
          </p>
        </div>
        <Reveal delay={300} className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
          <Maskot3D />
        </Reveal>
      </div>
    </section>
  );
}

function Layanan() {
  return (
    <section id="layanan" className="scroll-mt-16 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <JudulSeksi
          eyebrow="Layanan Akademik"
          judul="Semua kebutuhan akademik dalam satu pintu"
          deskripsi="Setiap layanan tersedia sesuai peran Anda setelah masuk."
        />
        <LayananInteraktif />
      </div>
    </section>
  );
}

function Peran() {
  return (
    <section id="peran" className="scroll-mt-16 border-y border-hairline bg-ivory-50 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <JudulSeksi
          eyebrow="Satu Sistem, Tiga Peran"
          judul="Dirancang untuk setiap orang di kampus"
          deskripsi="Setelah masuk, NUSADIKA menampilkan menu dan dashboard sesuai peran akun Anda."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PERAN.map(({ icon: Icon, nama, ringkas, tugas }, i) => (
            <Reveal as="article" key={nama} delay={i * 120} className="group rounded-lg border border-hairline bg-white p-6 shadow-xs transition-[box-shadow,border-color] duration-200 hover:border-ivory-300 hover:shadow-md">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-md bg-navy-900 text-ivory transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                  <Icon size={20} aria-hidden />
                </span>
                <h3 className="font-serif text-xl/7 font-semibold">{nama}</h3>
              </div>
              <p className="mt-4 text-slate">{ringkas}</p>
              <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
                {tugas.map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-navy-700" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Alur() {
  return (
    <section id="alur" className="scroll-mt-16 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <JudulSeksi
          eyebrow="Alur Akademik"
          judul="Dari rencana studi hingga hasil studi"
          deskripsi="Satu semester di NUSADIKA berjalan dalam lima langkah yang saling terhubung."
        />
        <ol className="mt-10 grid gap-4 md:grid-cols-5">
          {ALUR.map(({ judul, isi, role }, i) => (
            <Reveal as="li" key={judul} delay={i * 120} className="group relative pt-4">
              <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-navy-900 transition-transform duration-700 ease-out group-data-[tampil=true]/reveal:scale-x-100" style={{ transitionDelay: `${i * 120 + 200}ms` }} />
              <p className="font-serif text-[32px]/10 font-semibold tabular-nums text-slate-400 transition-colors duration-200 group-hover:text-navy-900">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-base font-semibold">{judul}</h3>
              <p className="mt-1 text-slate">{isi}</p>
              <p className="mt-3 inline-block rounded-sm bg-neutral-tint px-2 py-0.5 text-xs font-medium text-neutral">{role}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Informasi({ periode }) {
  const kartu = [
    { icon: CalendarDays, judul: 'Periode Aktif', isi: periode, ket: 'Pengisian KRS dan input nilai mengikuti periode ini.' },
    { icon: Gauge, judul: 'Batas Beban Studi', isi: `${MAKS_SKS} SKS`, ket: 'Batas maksimal SKS per semester saat menyusun KRS.' },
    { icon: CircleHelp, judul: 'Bantuan Akun', isi: 'Bagian Akademik', ket: 'Akun dibuat oleh bagian akademik. Lupa password? Hubungi bagian akademik untuk reset.' },
  ];
  return (
    <section id="informasi" className="latar-navy scroll-mt-16 bg-navy-900 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <JudulSeksi gelap eyebrow="Informasi" judul="Yang perlu Anda ketahui" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {kartu.map(({ icon: Icon, judul, isi, ket }, i) => (
            <Reveal key={judul} delay={i * 120} className="rounded-lg border border-navy-700 bg-navy-800 p-6 transition-colors duration-200 hover:border-navy-300/40">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-navy-300">
                <Icon size={16} aria-hidden />
                {judul}
              </p>
              <p className="mt-3 font-serif text-2xl/8 font-semibold text-ivory">{isi}</p>
              <p className="mt-2 text-navy-200">{ket}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Ajakan({ tujuan, labelTujuan, sudahMasuk }) {
  return (
    <section className="py-16 md:py-20">
      <Reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center md:px-8">
        <div>
          <h2 className="font-serif text-2xl/8 font-semibold md:text-[28px]/9">Siap melanjutkan studi Anda?</h2>
          <p className="mt-2 text-slate">
            {sudahMasuk
              ? 'Akun Anda sudah aktif. Buka dashboard untuk mengelola layanan sesuai peran Anda.'
              : 'Masuk dengan akun NUSADIKA untuk membuka layanan sesuai peran Anda.'}
          </p>
        </div>
        <Link href={tujuan} className={`${TOMBOL} efek-kilau group shrink-0 bg-navy-900 text-white hover:bg-navy-800`}>
          {sudahMasuk ? labelTujuan : 'Masuk ke Portal'}
          <ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-hairline bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
        <div>
          <Logo />
          <p className="mt-3 text-slate">{NAMA_LENGKAP}</p>
          <p className="mt-1 text-xs text-slate">{TAGLINE}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate">Jelajahi</p>
          <ul className="mt-3 space-y-2">
            {NAVIGASI.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="hover:underline">{n.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate">Akses</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/login" className="hover:underline">Masuk</Link></li>
            <li className="text-slate">Reset password melalui bagian akademik</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-slate md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} NUSADIKA</p>
          <p className="uppercase tracking-[0.12em]">{PILAR.join(' · ')}</p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage({ user, tujuan, periode }) {
  const labelTujuan = user ? 'Buka Dashboard' : 'Masuk';
  return (
    <>
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2">
        Lewati ke konten
      </a>
      <noscript>
        <style>{'[data-reveal]{opacity:1!important;translate:none!important}'}</style>
      </noscript>
      <HeaderLanding tujuan={tujuan} labelTujuan={labelTujuan} pengguna={user?.role === 'MAHASISWA' ? user : null} />
      <main id="konten">
        <Hero tujuan={tujuan} labelTujuan={labelTujuan} sudahMasuk={Boolean(user)} />
        <Layanan />
        <Peran />
        <Alur />
        <Informasi periode={periode} />
        <Ajakan tujuan={tujuan} labelTujuan={labelTujuan} sudahMasuk={Boolean(user)} />
      </main>
      <Footer />
    </>
  );
}