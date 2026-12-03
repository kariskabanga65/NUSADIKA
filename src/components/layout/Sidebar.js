'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { LABEL_ROLE } from '@/lib/roles';
import Logo from './Logo';
import { MENU, itemAktif } from './navigation';
import { useLogout } from './useLogout';
import { inisial } from './inisial';

// Penanda memuat saat menu diklik dan halaman tujuan belum siap (elemen selalu ada, hanya opacity berubah).
function PenandaMuat() {
  const { pending } = useLinkStatus();
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-x-2 bottom-0.5 h-0.5 overflow-hidden rounded-full transition-opacity duration-200 ${pending ? 'opacity-100' : 'opacity-0'}`}>
      <span className="anim-kilau block h-full w-1/2 bg-gold" />
    </span>
  );
}

// mode: 'penuh' (desktop/drawer) atau 'rail' (tablet, ikon saja).
export default function Sidebar({ user, mode = 'penuh', onNavigate }) {
  const pathname = usePathname();
  const { keluar, proses } = useLogout();
  const rail = mode === 'rail';
  const hrefAktif = itemAktif(user.role, pathname)?.href;

  return (
    <div className="latar-navy flex h-full flex-col bg-navy-900 text-navy-200">
      <div className={`flex h-16 shrink-0 items-center ${rail ? 'justify-center' : 'px-5'}`}>
        <Logo gelap ringkas={rail} />
      </div>
      <nav aria-label="Menu utama" className="flex-1 overflow-y-auto px-3 py-2">
        {MENU[user.role].map((bagian, i) => (
          <div key={bagian.grup ?? i} className="mb-4">
            {bagian.grup &&
              (rail ? (
                <div className="mx-2 mb-2 border-t border-navy-700" aria-hidden />
              ) : (
                <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-300">{bagian.grup}</p>
              ))}
            <ul className="space-y-0.5">
              {bagian.items.map(({ label, href, icon: Ikon, siap }) => {
                const aktif = hrefAktif === href;
                const kelas = `relative flex h-11 items-center gap-3 rounded-md transition-colors duration-150 lg:h-10 ${rail ? 'justify-center' : 'px-3'}`;
                const isi = (
                  <>
                    {aktif && <span className="absolute inset-y-2 left-0 w-0.5 bg-gold" aria-hidden />}
                    <Ikon size={20} strokeWidth={1.75} className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
                    <span className={rail ? 'sr-only' : 'flex-1'}>{label}</span>
                  </>
                );
                return (
                  <li key={href}>
                    {siap ? (
                      <Link
                        href={href}
                        title={rail ? label : undefined}
                        aria-current={aktif ? 'page' : undefined}
                        onClick={onNavigate}
                        className={`group ${kelas} ${aktif ? 'bg-navy-800 text-ivory' : 'hover:bg-navy-800 hover:text-ivory'}`}
                      >
                        {isi}
                        <PenandaMuat />
                      </Link>
                    ) : (
                      <span aria-disabled="true" title={`${label} — belum tersedia`} className={`${kelas} cursor-not-allowed opacity-50`}>
                        {isi}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className={`flex shrink-0 items-center gap-3 border-t border-navy-700 p-3 ${rail ? 'flex-col' : ''}`}>
        <Link
          href="/profil"
          onClick={onNavigate}
          aria-label={rail ? `Profil ${user.nama}` : undefined}
          title={rail ? 'Profil' : undefined}
          className={`flex min-w-0 items-center gap-3 rounded-md p-1 hover:bg-navy-800 ${rail ? '' : 'flex-1'}`}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-800 text-xs font-semibold text-ivory" aria-hidden>
            {inisial(user.nama)}
          </span>
          {!rail && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ivory">{user.nama}</span>
              <span className="block text-xs text-navy-300">{LABEL_ROLE[user.role]}</span>
            </span>
          )}
        </Link>
        <button type="button" onClick={keluar} disabled={proses} aria-label="Keluar" title="Keluar" className="grid size-11 place-items-center rounded-md hover:bg-navy-800 disabled:opacity-50 lg:size-9">
          <LogOut size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
