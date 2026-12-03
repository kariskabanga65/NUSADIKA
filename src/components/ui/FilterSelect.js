'use client';

import { ChevronDown } from 'lucide-react';

// Filter pilihan tunggal berbasis <select> native agar ramah mobile (design.md C-07/C-10).
export default function FilterSelect({ label, value, onChange, options, semuaLabel = 'Semua' }) {
  const aktif = value !== '';
  return (
    <label className="relative block w-full sm:w-auto">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-12 w-full appearance-none rounded-md border bg-white pl-3 pr-9 text-base md:h-10 md:text-sm ${aktif ? 'border-navy-900 font-medium' : 'border-slate-400 hover:border-slate'}`}
      >
        <option value="">{`${label}: ${semuaLabel}`}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {`${label}: ${o.label}`}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden />
    </label>
  );
}
