'use client';

import FilterSelect from '@/components/ui/FilterSelect';
import { useUrlParams } from '@/components/ui/useUrlParams';

// Filter tunggal yang disimpan di query string; dipakai halaman server.
export default function UrlFilter({ nama, label, options, value, semuaLabel, wajib = false }) {
  const url = useUrlParams();
  if (wajib) {
    return (
      <label className="relative block w-full sm:w-auto">
        <span className="sr-only">{label}</span>
        <select
          value={value}
          onChange={(e) => url.set({ [nama]: e.target.value })}
          className="h-12 w-full rounded-md border border-slate-400 bg-white px-3 text-base md:h-10 md:text-sm"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {`${label}: ${o.label}`}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return <FilterSelect label={label} value={value ?? url.get(nama)} semuaLabel={semuaLabel} onChange={(v) => url.set({ [nama]: v })} options={options} />;
}
