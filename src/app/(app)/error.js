'use client';

import { AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';

export default function ErrorState({ reset }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="Data gagal dimuat"
      description="Terjadi kesalahan. Coba lagi beberapa saat lagi."
      action={<Button onClick={reset}>Coba lagi</Button>}
    />
  );
}
