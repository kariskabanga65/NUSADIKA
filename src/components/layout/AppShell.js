'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Menu, PanelLeft } from 'lucide-react';
import Breadcrumb from './Breadcrumb';
import ProfileDropdown from './ProfileDropdown';
import Sidebar from './Sidebar';

// Desktop: sidebar tetap 264px. Tablet: rail 72px. Mobile: drawer (design.md §17).
export default function AppShell({ user, periode, children }) {
  const [buka, setBuka] = useState(false);
  const dialog = useRef(null);

  useEffect(() => {
    const el = dialog.current;
    if (buka && !el.open) el.showModal();
    if (!buka && el.open) el.close();
  }, [buka]);

  const chip = (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-hairline px-3 py-1 text-xs font-medium text-gold-700">
      <CalendarDays size={14} aria-hidden /> {periode}
    </span>
  );

  return (
    <div className="min-h-dvh">
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2">
        Lewati ke konten
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-18 md:block lg:hidden">
        <Sidebar user={user} mode="rail" />
      </aside>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-66 lg:block">
        <Sidebar user={user} />
      </aside>
      <dialog
        ref={dialog}
        onClose={() => setBuka(false)}
        onClick={(e) => e.target === e.currentTarget && setBuka(false)}
        aria-label="Menu navigasi"
        className="dialog-kiri m-0 h-dvh max-h-none w-72 max-w-[85vw] backdrop:bg-navy-900/40"
      >
        <Sidebar user={user} onNavigate={() => setBuka(false)} />
      </dialog>

      <div className="md:pl-18 lg:pl-66">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-hairline bg-white px-4 md:px-6 lg:px-8">
          <button type="button" onClick={() => setBuka(true)} aria-label="Buka menu" className="grid size-11 place-items-center rounded-md hover:bg-ivory-100 lg:hidden">
            <Menu size={20} className="md:hidden" aria-hidden />
            <PanelLeft size={20} className="hidden md:block" aria-hidden />
          </button>
          <div className="min-w-0 flex-1">
            <Breadcrumb role={user.role} />
          </div>
          <div className="hidden md:block">{chip}</div>
          <ProfileDropdown user={user} />
        </header>
        <main id="konten" className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8 xl:p-10">
          <div className="mb-4 md:hidden">{chip}</div>
          {children}
        </main>
      </div>
    </div>
  );
}
