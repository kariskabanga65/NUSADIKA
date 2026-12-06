import Link from 'next/link';
import { Award, ArrowRight, BookOpen, ClipboardList, CircleUser, History, LayoutDashboard } from 'lucide-react';
import Logo from '@/components/layout/Logo';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import SksMeter from '@/components/ui/SksMeter';
import { GradeChip, StatusKrs, StatusMahasiswa } from '@/components/ui/StatusBadge';
import { PILAR, SUBJUDUL } from '@/lib/config';
import { angka2 } from '@/lib/format';
import { LABEL_STATUS_MAHASISWA } from '@/lib/validation/master';
import { Reveal } from './Gerak';
import HeaderLanding from './HeaderLanding';
import { Informasi, JudulSeksi } from './LandingPage';
import Maskot3D from './Maskot3D';
import './landing.css';

const NAVIGASI_MAHASISWA = [
    { href: '#ringkasan', label: 'Ringkasan' },
    { href: '#pintasan', label: 'Pintasan' },
    { href: '#informasi', label: 'Informasi' },
];

const PINTASAN = [
    { href: '/mahasiswa', icon: LayoutDashboard, judul: 'Dashboard', isi: 'Ringkasan lengkap studi Anda.' },
    { href: '/mahasiswa/mata-kuliah', icon: BookOpen, judul: 'Mata Kuliah', isi: 'Telusuri katalog mata kuliah yang dibuka.' },
    { href: '/mahasiswa/krs', icon: ClipboardList, judul: 'KRS Saya', isi: 'Susun dan ajukan rencana studi.' },
    { href: '/mahasiswa/krs/riwayat', icon: History, judul: 'Riwayat KRS', isi: 'Jejak pengajuan KRS tiap semester.' },
    { href: '/mahasiswa/nilai', icon: Award, judul: 'Nilai (KHS)', isi: 'Kartu Hasil Studi dan IP semester.' },
    { href: '/profil', icon: CircleUser, judul: 'Profil', isi: 'Data akun dan ganti password.' },
];

const TOMBOL = 'inline-flex h-12 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-semibold transition-colors';
const muncul = (ms, kelas = '') => ({ className: `nd-muncul ${kelas}`, style: { animationDelay: `${ms}ms` } });

// Teks dan tombol kartu KRS mengikuti status (sama dengan kartu KRS di dashboard).
function ringkasKrs(krs, statusMahasiswa) {
    if (statusMahasiswa !== 'AKTIF') {
        return { teks: `Status Anda ${LABEL_STATUS_MAHASISWA[statusMahasiswa] ?? statusMahasiswa}; pengisian KRS tidak tersedia.`, cta: null };
    }
    if (!krs) return { teks: 'Anda belum mengisi KRS periode ini.', cta: { label: 'Isi KRS', variant: 'primary' } };
    if (krs.status === 'DRAFT') return { teks: 'KRS belum diajukan.', cta: { label: 'Lanjutkan KRS', variant: 'primary' } };
    if (krs.status === 'DIAJUKAN') return { teks: 'Menunggu persetujuan bagian akademik.', cta: { label: 'Lihat KRS', variant: 'secondary' } };
    if (krs.status === 'DISETUJUI') return { teks: `${krs.jumlahMk} mata kuliah · ${krs.totalSks} SKS`, cta: { label: 'Lihat KRS', variant: 'secondary' } };
    return { teks: krs.catatan ? `“${krs.catatan}”` : 'KRS Anda ditolak.', cta: { label: 'Revisi KRS', variant: 'primary' } };
}

function Hero({ profil, periode }) {
    const kata = `Selamat datang, ${profil.nama}`.split(' ');
    const setelahJudul = 150 + kata.length * 70;
    return (
        <section className="latar-navy relative isolate overflow-hidden bg-navy-900 text-ivory">
        <div aria-hidden className="nd-pola-kawung absolute inset-0 -z-10 opacity-[0.09]" />
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-12 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
            <div>
            <p {...muncul(0)}>
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">{SUBJUDUL}</span>
            </p>
            <h1 className="mt-4 font-serif text-[32px]/10 font-semibold md:text-6xl/[1.1]" aria-label={`Selamat datang, ${profil.nama}`}>
                {kata.map((k, i) => (
                <span key={i} aria-hidden>
                    <span className="nd-kata" style={{ animationDelay: `${150 + i * 70}ms` }}>
                    {k}
                    </span>{' '}
                </span>
                ))}
            </h1>
            <p {...muncul(setelahJudul, 'mt-4 text-base font-medium tabular-nums text-navy-200')}>
                {profil.nim} · {profil.programStudi} · Angkatan {profil.angkatan}
            </p>
            <div {...muncul(setelahJudul + 100)}>
                <p className="mt-6 max-w-xl text-navy-200">Berikut ringkasan studi Anda pada periode {periode}. Gunakan pintasan di bawah untuk langsung menuju menu yang Anda butuhkan.</p>
            </div>
            <div {...muncul(setelahJudul + 200)}>
                <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/mahasiswa" className={`${TOMBOL} nd-kilau group bg-ivory text-navy-900 hover:bg-white`}>
                    Buka Dashboard
                    <ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <a href="#pintasan" className={`${TOMBOL} border border-navy-700 text-ivory hover:border-navy-300/50 hover:bg-navy-800`}>
                    Pintasan menu
                </a>
                </div>
            </div>
            <p {...muncul(setelahJudul + 300, 'mt-12 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-300')}>{PILAR.join(' · ')}</p>
            </div>
            <Reveal delay={300} className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
            <Maskot3D />
            </Reveal>
        </div>
        </section>
    );
}

function Ringkasan({ profil, data, mataKuliah, periode }) {
    const { krs, ipk, ipPeriodeIni, maksSks, nilaiTerbaru } = data;
    const sks = krs?.totalSks ?? 0;
    const { teks, cta } = ringkasKrs(krs, profil.status);
    return (
        <section id="ringkasan" className="scroll-mt-16 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
            <JudulSeksi eyebrow="Ringkasan Studi" judul="Perkembangan studi Anda" deskripsi={`Data pribadi Anda untuk periode ${periode}, sama seperti di dashboard.`} />

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card reveal className="relative flex flex-col p-5 lg:p-6">
                <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-lg bg-gold" aria-hidden />
                <p className="text-[13px] text-slate">KRS {periode}</p>
                <div className="mt-2 min-h-6">{profil.status === 'AKTIF' ? krs && <StatusKrs status={krs.status} /> : <StatusMahasiswa status={profil.status} />}</div>
                <p className="mt-2 line-clamp-2 flex-1 text-sm">{teks}</p>
                {cta && (
                <div className="mt-4">
                    <Button variant={cta.variant} href="/mahasiswa/krs">
                    {cta.label}
                    </Button>
                </div>
                )}
            </Card>
            <Card reveal={120} className="p-5 lg:p-6">
                <p className="text-[13px] text-slate">SKS Diambil</p>
                <p className="mb-3 mt-2 font-serif text-[32px]/10 font-semibold tabular-nums">{sks}</p>
                <SksMeter nilai={sks} maks={maksSks} />
            </Card>
            <Card reveal={240} className="p-5 md:col-span-2 lg:col-span-1 lg:p-6">
                <p className="text-[13px] text-slate">IPK</p>
                {ipk === null ? (
                <p className="mt-2 text-sm text-slate">Belum ada nilai</p>
                ) : (
                <>
                    <p className="mt-2 font-serif text-[32px]/10 font-semibold tabular-nums">{angka2(ipk)}</p>
                    <p className="mt-1 text-xs text-slate">IP periode ini {ipPeriodeIni === null ? '—' : angka2(ipPeriodeIni)}</p>
                </>
                )}
            </Card>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card reveal className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
                <h3 className="font-semibold">Nilai Terbaru</h3>
                <Button variant="ghost" size="sm" href="/mahasiswa/nilai">
                    Lihat KHS <ArrowRight size={14} aria-hidden />
                </Button>
                </div>
                {nilaiTerbaru.length === 0 ? (
                <EmptyState icon={Award} title="Belum ada nilai" description="Nilai akan tampil setelah dosen menginput." />
                ) : (
                <ul className="divide-y divide-hairline">
                    {nilaiTerbaru.map((n) => (
                    <li key={n.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                        <span className="w-16 shrink-0 font-medium">{n.kode}</span>
                        <span className="min-w-0 flex-1 truncate">{n.nama}</span>
                        <span className="w-14 shrink-0 text-right tabular-nums">{n.angka === null ? '—' : angka2(n.angka)}</span>
                        <span className="w-20 shrink-0 text-right">
                        <GradeChip huruf={n.huruf} />
                        </span>
                    </li>
                    ))}
                </ul>
                )}
            </Card>

            <Card reveal={120} className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
                <h3 className="font-semibold">Mata Kuliah Semester Ini</h3>
                <Button variant="ghost" size="sm" href="/mahasiswa/krs">
                    Lihat KRS <ArrowRight size={14} aria-hidden />
                </Button>
                </div>
                {mataKuliah.length === 0 ? (
                <EmptyState icon={BookOpen} title="Belum ada mata kuliah" description="Mata kuliah tampil setelah Anda memilihnya di KRS." />
                ) : (
                <ul className="divide-y divide-hairline">
                    {mataKuliah.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                        <span className="w-16 shrink-0 font-medium">{m.kode}</span>
                        <span className="min-w-0 flex-1">
                        <span className="block truncate">{m.nama}</span>
                        <span className="block truncate text-xs text-slate">{m.dosen}</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-slate">{m.sks} SKS</span>
                    </li>
                    ))}
                </ul>
                )}
            </Card>
            </div>
        </div>
        </section>
    );
}

function Pintasan() {
    return (
        <section id="pintasan" className="scroll-mt-16 border-y border-hairline bg-ivory-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
            <JudulSeksi eyebrow="Pintasan" judul="Langsung ke menu yang Anda butuhkan" deskripsi="Pilih menu untuk masuk ke halaman terkait di dashboard." />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PINTASAN.map(({ href, icon: Icon, judul, isi }, i) => (
                <Reveal as="li" key={href} delay={i * 80}>
                <Link
                    href={href}
                    className="group flex h-full items-center gap-4 rounded-lg border border-hairline bg-white p-5 shadow-xs transition-[box-shadow,border-color] duration-200 hover:border-ivory-300 hover:shadow-md"
                >
                    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy-900 text-ivory transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                    <Icon size={20} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                    <span className="block font-serif text-lg/6 font-semibold">{judul}</span>
                    <span className="mt-1 block text-slate">{isi}</span>
                    </span>
                    <ArrowRight size={18} aria-hidden className="shrink-0 text-slate transition-transform duration-200 group-hover:translate-x-1 group-hover:text-navy-900" />
                </Link>
                </Reveal>
            ))}
            </ul>
        </div>
        </section>
    );
}

function FooterRingkas() {
    return (
        <footer className="border-t border-hairline bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate md:flex-row md:items-center md:justify-between md:px-8">
            <Logo />
            <p>© {new Date().getFullYear()} NUSADIKA</p>
        </div>
        </footer>
    );
}

// Beranda personal mahasiswa yang sudah masuk.
export default function BerandaMahasiswa({ profil, akun, data, mataKuliah, periode }) {
    return (
        <>
        <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2">
            Lewati ke konten
        </a>
        <noscript>
            <style>{'[data-reveal]{opacity:1!important;translate:none!important}'}</style>
        </noscript>
        <HeaderLanding tujuan="/mahasiswa" labelTujuan="Dashboard" navigasi={NAVIGASI_MAHASISWA} pengguna={{ nama: profil.nama, email: akun.email, role: akun.role }} />
        <main id="konten">
            <Hero profil={profil} periode={periode} />
            <Ringkasan profil={profil} data={data} mataKuliah={mataKuliah} periode={periode} />
            <Pintasan />
            <Informasi periode={periode} />
        </main>
        <FooterRingkas />
        </>
    );
}