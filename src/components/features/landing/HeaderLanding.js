'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUp, LayoutDashboard, LogIn, Menu, X } from 'lucide-react';
import Logo from '@/components/layout/Logo';
import ProfileDropdown from '@/components/layout/ProfileDropdown';
import { NAVIGASI } from './konten';

// Header beranda dan navigasi.
export default function HeaderLanding({ tujuan, labelTujuan, navigasi = NAVIGASI, pengguna = null }) {
  const [y, setY] = useState(0);
  const [progres, setProgres] = useState(0);
  const [aktif, setAktif] = useState('');
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const sebelumnya = html.style.scrollBehavior;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) html.style.scrollBehavior = 'smooth';

    let bingkai = 0;
    const perbarui = () => {
      bingkai = 0;
      const posisi = window.scrollY;
      const maks = html.scrollHeight - window.innerHeight;
      setY(posisi);
      setProgres(maks > 0 ? Math.min(posisi / maks, 1) : 0);
    };
    const onScroll = () => {
      if (!bingkai) bingkai = requestAnimationFrame(perbarui);
    };
    perbarui();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const seksi = navigasi.map((n) => document.querySelector(n.href)).filter(Boolean);
    const io = new IntersectionObserver(
      (entri) => {
        for (const e of entri) if (e.isIntersecting) setAktif(`#${e.target.id}`);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    seksi.forEach((s) => io.observe(s));

    const IkonTujuan = tujuan === '/login' ? LogIn : LayoutDashboard;

  return () => {
      html.style.scrollBehavior = sebelumnya;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (bingkai) cancelAnimationFrame(bingkai);
      io.disconnect();
    };
  }, [navigasi]);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === 'Escape' && setBuka(false);
    window.addEventListener('keydown', onKey);
    const IkonTujuan = tujuan === '/login' ? LogIn : LayoutDashboard;

  return () => window.removeEventListener('keydown', onKey);
  }, [buka]);

  const terguling = y > 8;

  const IkonTujuan = tujuan === '/login' ? LogIn : LayoutDashboard;

  return (
    <>
      <header
        className={`sticky top-0 z-30 border-b bg-ivory/90 backdrop-blur transition-[box-shadow,border-color] duration-200 ${
          terguling ? 'border-hairline shadow-sm' : 'border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
          <Link href="/" aria-label="NUSADIKA, beranda" onClick={() => setBuka(false)}>
            <Logo />
          </Link>
          <nav aria-label="Navigasi beranda" className="hidden items-center gap-1 md:flex">
            {navigasi.map((n) => (
              <a
                key={n.href}
                href={n.href}
                aria-current={aktif === n.href ? 'location' : undefined}
                className={`relative rounded-md px-3 py-2 text-[13px] font-medium transition-colors hover:bg-ivory-100 hover:text-navy-900 ${
                  aktif === n.href ? 'text-navy-900' : 'text-slate'
                }`}
              >
                {n.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 -bottom-px h-0.5 origin-left bg-gold transition-transform duration-300 ${
                    aktif === n.href ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {pengguna ? (
              <ProfileDropdown user={pengguna} />
            ) : (
              <Link
                href={tujuan}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-400 bg-white px-3.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:bg-ivory-50 max-sm:hidden"
              >
                <IkonTujuan size={15} aria-hidden />
                {labelTujuan}
              </Link>
            )}
            <button
              type="button"
              className="grid size-11 place-items-center rounded-md text-navy-900 transition-colors hover:bg-ivory-100 md:hidden"
              aria-expanded={buka}
              aria-controls="menu-beranda"
              aria-label={buka ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setBuka((b) => !b)}
            >
              {buka ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
          </div>
        </div>

        <div
          id="menu-beranda"
          className={`grid border-hairline transition-[grid-template-rows] duration-300 ease-out md:hidden ${
            buka ? 'grid-rows-[1fr] border-t' : 'grid-rows-[0fr]'
          }`}
        >
          <nav aria-label="Navigasi beranda (mobile)" className="overflow-hidden" inert={!buka}>
            <ul className="space-y-1 px-4 py-3">
              {navigasi.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    onClick={() => setBuka(false)}
                    className={`flex h-11 items-center rounded-md px-3 font-medium transition-colors hover:bg-ivory-100 ${
                      aktif === n.href ? 'bg-ivory-100 text-navy-900' : 'text-slate'
                    }`}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
              {!pengguna && (
                <li className="pt-2">
                  <Link
                    href={tujuan}
                    className="flex h-11 items-center justify-center gap-2 rounded-md bg-navy-900 font-semibold text-white"
                  >
                    <IkonTujuan size={16} aria-hidden />
                    {labelTujuan}
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>

        <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-navy-900" style={{ transform: `scaleX(${progres})` }} />
      </header>

      <a
        href="#"
        aria-label="Kembali ke atas"
        tabIndex={y > 600 ? 0 : -1}
        className={`fixed bottom-6 right-6 z-30 grid size-11 place-items-center rounded-full bg-navy-900 text-ivory shadow-md transition-[opacity,translate,background-color] duration-300 hover:bg-navy-800 ${
          y > 600 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUp size={18} aria-hidden />
      </a>
    </>
  );
}