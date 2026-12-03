'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useUrlParams } from './useUrlParams';

function nomorHalaman(sekarang, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const awal = Math.max(1, Math.min(sekarang - 2, total - 4));
  const daftar = Array.from({ length: 5 }, (_, i) => awal + i);
  if (daftar[0] > 1) daftar.splice(0, 1, 1, '…');
  if (daftar.at(-1) < total) daftar.splice(-1, 1, '…', total);
  return daftar;
}

export default function Pagination({ page, limit, total }) {
  const { href } = useUrlParams();
  if (!total) return null;
  const totalHalaman = Math.max(1, Math.ceil(total / limit));
  const dari = (page - 1) * limit + 1;
  const sampai = Math.min(page * limit, total);
  const tautan = (p) => href({ page: p > 1 ? p : null }, { resetPage: false });
  const tombol = 'grid size-11 place-items-center rounded-md md:size-9';

  const panah = (p, Ikon, label) =>
    p < 1 || p > totalHalaman ? (
      <span className={`${tombol} text-slate-400`} aria-disabled="true">
        <Ikon size={16} aria-hidden />
      </span>
    ) : (
      <Link href={tautan(p)} scroll={false} aria-label={label} className={`${tombol} hover:bg-ivory-100`}>
        <Ikon size={16} aria-hidden />
      </Link>
    );

  return (
    <nav aria-label="Navigasi halaman" className="flex items-center justify-between gap-4 border-t border-hairline px-4 py-3 text-[13px] text-slate">
      <p className="max-sm:hidden">
        Menampilkan {dari}–{sampai} dari {total}
      </p>
      <p className="sm:hidden">
        Halaman {page} dari {totalHalaman}
      </p>
      <div className="flex items-center gap-1">
        {panah(page - 1, ChevronLeft, 'Halaman sebelumnya')}
        <span className="flex items-center gap-1 max-sm:hidden">
          {nomorHalaman(page, totalHalaman).map((n, i) =>
            n === '…' ? (
              <span key={`e${i}`} className="px-1">…</span>
            ) : (
              <Link
                key={n}
                href={tautan(n)}
                scroll={false}
                aria-current={n === page ? 'page' : undefined}
                className={`${tombol} font-medium ${n === page ? 'bg-navy-900 text-white' : 'text-navy-900 hover:bg-ivory-100'}`}
              >
                {n}
              </Link>
            ),
          )}
        </span>
        {panah(page + 1, ChevronRight, 'Halaman berikutnya')}
      </div>
    </nav>
  );
}
