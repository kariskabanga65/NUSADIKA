'use client';

import { RotateCcw } from 'lucide-react';
import Button from './Button';

// Wadah toolbar daftar: pencarian, filter, dan tombol Reset bila ada filter aktif.
export default function ListToolbar({ children, onReset, adaFilter }) {
  return (
    <div className="flex flex-col gap-2 border-b border-hairline p-4 sm:flex-row sm:flex-wrap sm:items-center">
      {children}
      {adaFilter && (
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw size={16} aria-hidden /> Reset
        </Button>
      )}
    </div>
  );
}
