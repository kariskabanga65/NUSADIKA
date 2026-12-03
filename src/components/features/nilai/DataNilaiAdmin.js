'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { Award, Info } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import FilterSelect from '@/components/ui/FilterSelect';
import ListToolbar from '@/components/ui/ListToolbar';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import { GradeChip } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { useUrlParams } from '@/components/ui/useUrlParams';
import { PROGRAM_STUDI } from '@/lib/config';
import { angka2, labelSemesterAkademik } from '@/lib/format';

// P-17: seluruh nilai, read-only [ASUMSI A-011].
export default function DataNilaiAdmin({ data, page, limit, total, opsiPeriode, opsiMataKuliah }) {
  const url = useUrlParams();
  const adaFilter = ['q', 'periode', 'mataKuliahId', 'programStudi', 'belumDinilai'].some((k) => url.get(k));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const reset = () => url.set({ q: null, periode: null, mataKuliahId: null, programStudi: null, belumDinilai: null });

  return (
    <>
      <PageHeader eyebrow="Akademik" title="Data Nilai" />
      <p className="-mt-2 mb-4 flex items-center gap-2 text-[13px] text-slate">
        <Info size={14} aria-hidden /> Nilai diinput dan diperbarui oleh dosen pengampu.
      </p>
      <Card className="overflow-hidden">
        <ListToolbar adaFilter={adaFilter} onReset={reset}>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari NIM atau nama…" />
          <FilterSelect label="Periode" value={url.get('periode')} onChange={(v) => url.set({ periode: v })} options={opsiPeriode} />
          <FilterSelect label="Mata Kuliah" value={url.get('mataKuliahId')} onChange={(v) => url.set({ mataKuliahId: v })} options={opsiMataKuliah} />
          <FilterSelect label="Program Studi" value={url.get('programStudi')} onChange={(v) => url.set({ programStudi: v })} options={PROGRAM_STUDI.map((p) => ({ value: p, label: p }))} />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={url.get('belumDinilai') === '1'} onChange={(e) => url.set({ belumDinilai: e.target.checked ? '1' : null })} className="size-4 accent-navy-900" />
            Tampilkan yang belum dinilai
          </label>
        </ListToolbar>

        {data.length === 0 ? (
          <EmptyState icon={Award} title="Belum ada nilai untuk filter ini." action={adaFilter && <Button variant="secondary" onClick={reset}>Reset filter</Button>} />
        ) : (
          <Table redup={url.memuat}>
            <Thead>
              <Th>Periode</Th>
              <Th className="sticky left-0 bg-ivory-100">NIM</Th>
              <Th>Nama</Th>
              <Th>Kode</Th>
              <Th>Mata Kuliah</Th>
              <Th align="right">SKS</Th>
              <Th align="right">Nilai</Th>
              <Th>Huruf</Th>
              <Th>Dinilai oleh</Th>
            </Thead>
            <tbody>
              {data.map((n) => (
                <Tr key={n.id}>
                  <Td className="whitespace-nowrap">
                    {n.tahunAkademik} {labelSemesterAkademik(n.semester)}
                  </Td>
                  <Td className="sticky left-0 bg-white font-medium tabular-nums">
                    <Link href={`/admin/mahasiswa/${n.mahasiswa.id}?tab=nilai`} className="hover:underline">
                      {n.mahasiswa.nim}
                    </Link>
                  </Td>
                  <Td>{n.mahasiswa.nama}</Td>
                  <Td className="font-medium">{n.mataKuliah.kode}</Td>
                  <Td>{n.mataKuliah.nama}</Td>
                  <Td align="right">{n.sks}</Td>
                  <Td align="right">{angka2(n.angka)}</Td>
                  <Td>
                    <GradeChip huruf={n.huruf} />
                  </Td>
                  <Td className="text-slate">{n.dinilaiOleh ?? '—'}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} limit={limit} total={total} />
      </Card>
    </>
  );
}
