'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, CircleUser, LayoutDashboard, LogOut } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { LABEL_ROLE } from '@/lib/roles';
import { inisial } from './inisial';
import { useLogout } from './useLogout';

export default function ProfileDropdown({ user }) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef(null);
  const pemicu = useRef(null);
  const { keluar, proses } = useLogout();

  useEffect(() => {
    if (!buka) return;
    wadah.current.querySelector('[role="menuitem"]:not(:disabled)')?.focus();
    function klikLuar(e) {
      if (!wadah.current.contains(e.target)) setBuka(false);
    }
    document.addEventListener('pointerdown', klikLuar);
    return () => document.removeEventListener('pointerdown', klikLuar);
  }, [buka]);

  function tombol(e) {
    if (!buka) return;
    if (e.key === 'Escape') {
      setBuka(false);
      pemicu.current.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const item = [...wadah.current.querySelectorAll('[role="menuitem"]:not(:disabled)')];
      const arah = e.key === 'ArrowDown' ? 1 : -1;
      item[(item.indexOf(document.activeElement) + arah + item.length) % item.length]?.focus();
    } else if (e.key === 'Tab') {
      setBuka(false);
    }
  }

  const kelasItem = 'flex h-11 w-full items-center gap-2 px-4 text-left hover:bg-ivory-100 disabled:cursor-not-allowed disabled:opacity-50 lg:h-10';

  return (
    <div ref={wadah} className="relative" onKeyDown={tombol}>
      <button
        ref={pemicu}
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={buka}
        aria-label={`Menu akun ${user.nama}`}
        className={`flex h-11 items-center gap-2 rounded-md px-1.5 transition-colors hover:bg-ivory-100 ${buka ? 'bg-ivory-100' : ''}`}
      >
        <span className="grid size-8 place-items-center rounded-full bg-navy-900 text-xs font-semibold text-ivory" aria-hidden>
          {inisial(user.nama)}
        </span>
        <span className="hidden max-w-40 truncate font-medium lg:block">{user.nama}</span>
        <ChevronDown size={16} className={`text-slate transition-transform duration-200 ${buka ? 'rotate-180 text-navy-900' : ''}`} aria-hidden />
      </button>
      {buka && (
        <div role="menu" className="anim-toast absolute right-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-md border border-hairline bg-white py-1 shadow-md">
          <div className="border-b border-hairline px-4 py-3">
            <p className="truncate font-semibold">{user.nama}</p>
            <p className="mb-2 truncate text-xs text-slate">{user.email}</p>
            <Badge dot={false} variant={user.role === 'ADMIN' ? 'admin' : 'outline'}>{LABEL_ROLE[user.role]}</Badge>
          </div>
          {user.role === 'MAHASISWA' && (
            <Link href="/mahasiswa" role="menuitem" onClick={() => setBuka(false)} className={kelasItem}>
              <LayoutDashboard size={16} aria-hidden /> Dashboard
            </Link>
          )}
          <Link href="/profil" role="menuitem" onClick={() => setBuka(false)} className={kelasItem}>
            <CircleUser size={16} aria-hidden /> Profil
          </Link>
          <div className="my-1 border-t border-hairline" />
          <button type="button" role="menuitem" onClick={keluar} disabled={proses} className={`${kelasItem} text-danger`}>
            <LogOut size={16} aria-hidden /> Keluar
          </button>
        </div>
      )}
    </div>
  );
}