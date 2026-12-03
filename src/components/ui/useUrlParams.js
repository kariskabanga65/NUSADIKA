'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useTransition } from 'react';

// Filter, pencarian, dan halaman disimpan di query string (design.md §13 aturan umum).
export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [memuat, startTransition] = useTransition();

  const href = useCallback(
    (ubah, { resetPage = true } = {}) => {
      const sp = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(ubah)) {
        if (v === null || v === undefined || v === '') sp.delete(k);
        else sp.set(k, String(v));
      }
      if (resetPage && !('page' in ubah)) sp.delete('page');
      const qs = sp.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, searchParams],
  );

  const set = useCallback(
    (ubah, opsi) => startTransition(() => router.replace(href(ubah, opsi), { scroll: false })),
    [router, href],
  );

  return { get: (k) => searchParams.get(k) ?? '', set, href, memuat };
}
