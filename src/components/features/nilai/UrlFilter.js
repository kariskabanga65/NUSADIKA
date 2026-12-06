'use client';

import FilterSelect from '@/components/ui/FilterSelect';
import { useUrlParams } from '@/components/ui/useUrlParams';

// Filter tunggal yang disimpan di query string; dipakai halaman server.
export default function UrlFilter({ nama, label, options, value, semuaLabel, wajib = false }) {
  const url = useUrlParams();
  return (
    <FilterSelect
      label={label}
      value={value ?? url.get(nama)}
      semuaLabel={semuaLabel}
      tanpaSemua={wajib}
      onChange={(v) => url.set({ [nama]: v })}
      options={options}
    />
  );
}
