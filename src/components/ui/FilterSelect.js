'use client';

import SelectMenu from './SelectMenu';

// Filter pilihan tunggal bertema NUSADIKA (design.md C-07/C-10).
export default function FilterSelect({ label, value, onChange, options, semuaLabel = 'Semua', tanpaSemua = false }) {
  const aktif = tanpaSemua ? false : value !== '';
  const daftarOpsi = [
    ...(tanpaSemua ? [] : [{ value: '', label: `${label}: ${semuaLabel}` }]),
    ...options.map((o) => ({ value: o.value, label: `${label}: ${o.label}` })),
  ];

  return (
    <div className="w-full sm:w-auto">
      <SelectMenu
        value={value}
        onValueChange={onChange}
        options={daftarOpsi}
        active={aktif}
        ariaLabel={label}
        triggerClassName="w-full sm:min-w-42"
      />
    </div>
  );
}
