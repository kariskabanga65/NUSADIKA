'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { itemAktif } from './navigation';

const LABEL_DETAIL = { '/admin/mahasiswa': 'Detail Mahasiswa', '/admin/krs': 'Proses KRS', '/dosen/mata-kuliah': 'Peserta & Nilai' };

export default function Breadcrumb({ role }) {
  const pathname = usePathname();
  const item = itemAktif(role, pathname);
  const detail = item && pathname !== item.href && !item.awalan;
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 text-[13px]">
      {detail ? (
        <ol className="flex min-w-0 items-center gap-1">
          <li className="shrink-0">
            <Link href={item.href} className="text-slate hover:text-navy-900">{item.label}</Link>
          </li>
          <ChevronRight size={14} className="shrink-0 text-slate" aria-hidden />
          <li aria-current="page" className="truncate font-medium">{LABEL_DETAIL[item.href] ?? 'Detail'}</li>
        </ol>
      ) : (
        <span aria-current="page" className="block truncate font-medium">{pathname === '/profil' ? 'Profil' : (item?.label ?? 'NUSADIKA')}</span>
      )}
    </nav>
  );
}
