'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchInput({ value, onChange, placeholder, label }) {
  const [teks, setTeks] = useState(value);
  const terakhir = useRef(value);
  const aksi = useRef(onChange);

  useEffect(() => {
    aksi.current = onChange;
  });

  useEffect(() => {
    if (value !== terakhir.current) {
      terakhir.current = value;
      setTeks(value);
    }
  }, [value]);

  useEffect(() => {
    if (teks.trim() === terakhir.current) return;
    const t = setTimeout(() => {
      terakhir.current = teks.trim();
      aksi.current(terakhir.current);
    }, 400);
    return () => clearTimeout(t);
  }, [teks]);

  return (
    <div className="relative w-full md:max-w-xs">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden />
      <input
        type="search"
        aria-label={label ?? placeholder}
        value={teks}
        placeholder={placeholder}
        onChange={(e) => setTeks(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setTeks('')}
        className="h-12 w-full rounded-md border border-slate-400 bg-white pl-9 pr-10 text-base placeholder:text-slate hover:border-slate md:h-10 md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {teks && (
        <button type="button" onClick={() => setTeks('')} aria-label="Kosongkan pencarian" className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-slate hover:bg-ivory-100">
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}