'use client';

import { RotateCcw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useUrlParams } from '@/components/ui/useUrlParams';

// Menghapus semua filter laporan (FR-054 AC-2).
export default function ResetFilter({ nama, label = 'Reset', variant = 'ghost' }) {
  const url = useUrlParams();
  const aktif = nama.some((n) => url.get(n));
  if (!aktif && variant === 'ghost') return null;
  return (
    <Button variant={variant} onClick={() => url.set(Object.fromEntries(nama.map((n) => [n, null])))}>
      {variant === 'ghost' && <RotateCcw size={16} aria-hidden />} {label}
    </Button>
  );
}
