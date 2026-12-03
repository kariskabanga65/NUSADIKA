'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';

export function useLogout() {
  const router = useRouter();
  const toast = useToast();
  const [proses, setProses] = useState(false);

  async function keluar() {
    setProses(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error();
      toast('Anda telah keluar.');
      router.replace('/login');
      router.refresh();
    } catch {
      toast('Terjadi kesalahan. Coba lagi beberapa saat lagi.', 'danger');
      setProses(false);
    }
  }

  return { keluar, proses };
}
