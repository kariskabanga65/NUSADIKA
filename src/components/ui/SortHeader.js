'use client';

import Link from 'next/link';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useUrlParams } from './useUrlParams';

export default function SortHeader({ kolom, label, bawaan, align = 'left' }) {
  const { get, href } = useUrlParams();
  const sort = get('sort') || bawaan;
  const order = get('order') === 'desc' ? 'desc' : 'asc';
  const aktif = sort === kolom;
  const berikut = aktif && order === 'asc' ? 'desc' : 'asc';
  const Ikon = aktif ? (order === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th scope="col" aria-sort={aktif ? (order === 'asc' ? 'ascending' : 'descending') : undefined} className={`px-4 ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <Link href={href({ sort: kolom, order: berikut })} scroll={false} className="inline-flex items-center gap-1 hover:text-navy-900">
        {label}
        <Ikon size={14} aria-hidden />
      </Link>
    </th>
  );
}
