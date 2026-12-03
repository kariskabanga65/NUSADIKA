'use client';

import { useState } from 'react';
import { Reveal } from './Gerak';
import { LAYANAN } from './konten';

const PILIHAN = ['Semua', 'Admin', 'Dosen', 'Mahasiswa'];

// Kartu layanan dengan filter per peran.
export default function LayananInteraktif() {
  const [peran, setPeran] = useState('Semua');
  const daftar = peran === 'Semua' ? LAYANAN : LAYANAN.filter((l) => l.role === peran);

  return (
    <>
      <Reveal delay={100} className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Tampilkan layanan untuk">
        {PILIHAN.map((p) => {
          const dipilih = p === peran;
          const jumlah = p === 'Semua' ? LAYANAN.length : LAYANAN.filter((l) => l.role === p).length;
          return (
            <button
              key={p}
              type="button"
              aria-pressed={dipilih}
              onClick={() => setPeran(p)}
              className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors max-md:h-11 ${
                dipilih ? 'border-navy-900 bg-navy-900 text-white' : 'border-hairline bg-white text-slate hover:border-slate-400 hover:text-navy-900'
              }`}
            >
              {p}
              <span className={`text-xs tabular-nums ${dipilih ? 'text-navy-200' : 'text-slate-400'}`}>{jumlah}</span>
            </button>
          );
        })}
      </Reveal>
      <p className="sr-only" aria-live="polite">
        {daftar.length} layanan ditampilkan
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {daftar.map(({ icon: Icon, judul, isi, role }, i) => (
          <Reveal as="li" key={`${peran}-${judul}`} delay={(i % 4) * 80} className="flex">
            <div className="group flex w-full flex-col rounded-lg border border-hairline bg-white p-5 shadow-xs transition-[translate,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-ivory-300 hover:shadow-md">
              <span className="grid size-10 place-items-center rounded-md bg-ivory-100 text-navy-900 transition-colors duration-200 group-hover:bg-navy-900 group-hover:text-ivory">
                <Icon size={20} aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold">{judul}</h3>
              <p className="mt-1 flex-1 text-slate">{isi}</p>
              <p className="mt-4 text-xs font-medium text-slate">
                Untuk <span className="font-semibold text-navy-900">{role}</span>
              </p>
            </div>
          </Reveal>
        ))}
      </ul>
    </>
  );
}
