'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ClipboardCheck, FileCheck2, FileText, ListChecks, Users } from 'lucide-react';

const JEDA = 2800;

// Kartu ringkasan fitur di hero. Satu fitur disorot bergantian; berhenti saat
// kursor/fokus berada di kartu, dan tidak berjalan bila reduced motion aktif.
export default function RingkasanFitur({ maksSks }) {
  const fitur = [
    { icon: Users, judul: 'Data Master', isi: 'Mahasiswa, dosen, dan mata kuliah', role: 'Admin' },
    { icon: ClipboardCheck, judul: 'KRS', isi: `Susun dan ajukan, maksimal ${maksSks} SKS`, role: 'Mahasiswa' },
    { icon: FileCheck2, judul: 'Persetujuan KRS', isi: 'Setujui atau tolak dengan catatan', role: 'Admin' },
    { icon: ListChecks, judul: 'Input & Rekap Nilai', isi: 'Nilai per mata kuliah yang diampu', role: 'Dosen' },
    { icon: FileText, judul: 'Nilai & KHS', isi: 'Hasil studi dan IP semester', role: 'Mahasiswa' },
  ];
  const [aktif, setAktif] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [bergerak, setBergerak] = useState(false);

  useEffect(() => {
    setBergerak(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!bergerak || jeda) return;
    const t = setTimeout(() => setAktif((a) => (a + 1) % fitur.length), JEDA);
    return () => clearTimeout(t);
  }, [aktif, jeda, bergerak, fitur.length]);

  return (
    <div className="nd-melayang">
      <div
        className="rounded-xl border border-navy-700 bg-navy-800 p-2 shadow-lg"
        onMouseEnter={() => setJeda(true)}
        onMouseLeave={() => setJeda(false)}
        onFocus={() => setJeda(true)}
        onBlur={() => setJeda(false)}
      >
        <div className="rounded-lg bg-white p-5 text-navy-900">
          <div className="flex items-start justify-between border-b border-hairline pb-4">
            <div>
              <p className="font-serif text-base font-semibold tracking-[0.18em]">NUSADIKA</p>
              <h2 className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">Ringkasan Fitur</h2>
            </div>
            <span className="rounded-sm bg-neutral-tint px-2 py-0.5 text-xs font-medium text-neutral">3 peran</span>
          </div>
          <ul className="mt-2">
            {fitur.map(({ icon: Icon, judul, isi, role }, i) => {
              const disorot = bergerak && i === aktif;
              return (
                <li
                  key={judul}
                  style={{ transitionDelay: `${400 + i * 90}ms` }}
                  className="-mx-2 translate-x-3 opacity-0 transition-[opacity,translate] duration-500 ease-out group-data-[tampil=true]/reveal:translate-x-0 group-data-[tampil=true]/reveal:opacity-100"
                >
                  <div
                    onMouseEnter={() => setAktif(i)}
                    className={`relative flex items-center gap-3 overflow-hidden rounded-md px-2 py-2.5 transition-colors duration-300 ${
                      disorot ? 'bg-ivory-50' : 'hover:bg-ivory-50'
                    }`}
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-md transition-[background-color,color,scale] duration-300 ${
                        disorot ? 'scale-105 bg-navy-900 text-ivory' : 'bg-ivory-100 text-navy-900'
                      }`}
                    >
                      <Icon size={18} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{judul}</span>
                      <span className="block text-[13px] text-slate">{isi}</span>
                    </span>
                    <span className={`shrink-0 text-xs font-medium transition-colors duration-300 ${disorot ? 'text-navy-900' : 'text-slate'}`}>
                      {role}
                    </span>
                    {disorot && (
                      <span
                        key={aktif}
                        aria-hidden
                        className="nd-progres absolute inset-x-2 bottom-0 h-0.5 bg-navy-900/70"
                        style={{ animationDuration: `${JEDA}ms`, animationPlayState: jeda ? 'paused' : 'running' }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <a href="#layanan" className="group/tautan mt-3 flex items-center justify-between border-t border-hairline pt-4 text-[13px] font-semibold">
            Lihat semua layanan
            <ArrowRight size={16} aria-hidden className="transition-transform duration-200 group-hover/tautan:translate-x-1" />
          </a>
        </div>
      </div>
    </div>
  );
}
