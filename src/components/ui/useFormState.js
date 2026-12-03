'use client';

import { useState } from 'react';

// State form sederhana: nilai, error per field (klien + server), dan penanda perubahan.
export function useFormState(awal) {
  const [nilai, setNilai] = useState(awal);
  const [errors, setErrors] = useState({});
  const [berubah, setBerubah] = useState(false);

  const ubah = (nama, v) => {
    setNilai((n) => ({ ...n, [nama]: v }));
    setErrors((e) => (e[nama] ? { ...e, [nama]: undefined } : e));
    setBerubah(true);
  };

  const field = (nama) => ({
    name: nama,
    value: nilai[nama] ?? '',
    error: errors[nama],
    onChange: (e) => ubah(nama, e.target.value),
  });

  const reset = (baru) => {
    setNilai(baru);
    setErrors({});
    setBerubah(false);
  };

  return { nilai, ubah, field, errors, setErrors, berubah, reset };
}
