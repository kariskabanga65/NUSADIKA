'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { JENIS_LAPORAN } from '@/lib/laporan';

// Tab rute P-19. Periode dibawa antartab agar konteks filter tidak hilang.
export default function TabLaporan({ aktif }) {
  const sp = useSearchParams();
  const periode = sp.get('periode');
  return (
    <nav aria-label="Jenis laporan" className="-mx-4 mb-4 overflow-x-auto border-b border-hairline px-4 md:mx-0 md:px-0">
      <ul className="flex gap-1">
        {JENIS_LAPORAN.map((j) => {
          const href = `/admin/laporan/${j.jenis}${periode && j.jenis !== 'mahasiswa' ? `?periode=${encodeURIComponent(periode)}` : ''}`;
          const ini = j.jenis === aktif;
          return (
            <li key={j.jenis}>
              <Link
                href={href}
                aria-current={ini ? 'page' : undefined}
                className={`relative flex h-11 items-center whitespace-nowrap px-4 text-sm font-medium ${ini ? 'text-navy-900' : 'text-slate hover:text-navy-900'}`}
              >
                {j.label}
                {ini && <span className="absolute inset-x-3 -bottom-px h-0.5 bg-gold" aria-hidden />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
