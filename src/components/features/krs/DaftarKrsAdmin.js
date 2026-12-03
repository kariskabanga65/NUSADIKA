'use client';

import { useCallback } from 'react';
import { ClipboardList, Eye } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import FilterSelect from '@/components/ui/FilterSelect';
import IconButton from '@/components/ui/IconButton';
import ListToolbar from '@/components/ui/ListToolbar';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import { StatusKrs } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { useUrlParams } from '@/components/ui/useUrlParams';
import { PROGRAM_STUDI } from '@/lib/config';
import { labelSemesterAkademik, tanggal } from '@/lib/format';

const TAB = [
  ['SEMUA', 'Semua'],
  ['DIAJUKAN', 'Diajukan'],
  ['DISETUJUI', 'Disetujui'],
  ['DITOLAK', 'Ditolak'],
  ['DRAFT', 'Draft'],
];

// P-15. periode = "2026/2027|GANJIL"; status tab default ditentukan server.
export default function DaftarKrsAdmin({ data, page, limit, total, hitungan, status, periode, opsiPeriode }) {
  const url = useUrlParams();
  const adaFilter = ['q', 'programStudi'].some((k) => url.get(k));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const reset = () => url.set({ q: null, programStudi: null });
  const semua = Object.values(hitungan).reduce((a, b) => a + b, 0);
  const jumlah = (s) => (s === 'SEMUA' ? semua : hitungan[s]);
  const labelPeriode = (p) => {
    const [t, s] = p.split('|');
    return `${t} ${labelSemesterAkademik(s)}`;
  };

  return (
    <>
      <PageHeader eyebrow="Akademik" title="Kartu Rencana Studi" />
      <Card className="overflow-hidden">
        <div className="border-b border-hairline px-2 max-sm:hidden" role="tablist">
          <div className="flex overflow-x-auto">
            {TAB.map(([s, label]) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={status === s}
                onClick={() => url.set({ status: s })}
                className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${status === s ? 'border-navy-900 text-navy-900' : 'border-transparent text-slate hover:text-navy-900'}`}
              >
                {label}
                <span className={`rounded-full px-2 text-xs tabular-nums ${status === s ? 'bg-navy-900 text-white' : 'bg-ivory-200'}`}>{jumlah(s)}</span>
              </button>
            ))}
          </div>
        </div>
        <ListToolbar adaFilter={adaFilter} onReset={reset}>
          <label className="w-full sm:hidden">
            <span className="sr-only">Status</span>
            <select value={status} onChange={(e) => url.set({ status: e.target.value })} className="h-12 w-full rounded-md border border-slate-400 bg-white px-3 text-base">
              {TAB.map(([s, label]) => (
                <option key={s} value={s}>
                  {`Status: ${label} (${jumlah(s)})`}
                </option>
              ))}
            </select>
          </label>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari NIM atau nama…" />
          <FilterSelect
            label="Periode"
            semuaLabel="Semua periode"
            value={periode}
            onChange={(v) => url.set({ periode: v || 'SEMUA' })}
            options={opsiPeriode.map((p) => ({ value: `${p.tahunAkademik}|${p.semester}`, label: labelPeriode(`${p.tahunAkademik}|${p.semester}`) }))}
          />
          <FilterSelect label="Program Studi" value={url.get('programStudi')} onChange={(v) => url.set({ programStudi: v })} options={PROGRAM_STUDI.map((p) => ({ value: p, label: p }))} />
        </ListToolbar>

        {data.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={status === 'DIAJUKAN' ? 'Tidak ada KRS yang menunggu persetujuan.' : 'Belum ada KRS dengan status ini pada periode terpilih.'}
            action={adaFilter && <Button variant="secondary" onClick={reset}>Reset filter</Button>}
          />
        ) : (
          <>
            <div className="max-md:hidden">
              <Table redup={url.memuat}>
                <Thead>
                  <Th>NIM</Th>
                  <Th>Nama</Th>
                  <Th>Program Studi</Th>
                  <Th>Periode</Th>
                  <Th align="right">Total SKS</Th>
                  <Th>Status</Th>
                  <Th>Diajukan</Th>
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {data.map((k) => (
                    <Tr key={k.id}>
                      <Td className="font-medium tabular-nums">{k.mahasiswa.nim}</Td>
                      <Td>{k.mahasiswa.nama}</Td>
                      <Td>{k.mahasiswa.programStudi}</Td>
                      <Td>
                        {k.tahunAkademik} {labelSemesterAkademik(k.semester)}
                      </Td>
                      <Td align="right">{k.totalSks}</Td>
                      <Td>
                        <StatusKrs status={k.status} />
                      </Td>
                      <Td>{tanggal(k.tanggalPengajuan)}</Td>
                      <Td align="right">
                        <div className="flex justify-end">
                          <IconButton icon={Eye} label={`Tinjau KRS ${k.mahasiswa.nama}`} href={`/admin/krs/${k.id}`} />
                        </div>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className={`divide-y divide-hairline md:hidden ${url.memuat ? 'opacity-60' : ''}`}>
              {data.map((k) => (
                <li key={k.id} className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{k.mahasiswa.nama}</span>
                      <StatusKrs status={k.status} />
                    </div>
                    <p className="text-[13px] tabular-nums text-slate">{k.mahasiswa.nim}</p>
                    <p className="text-[13px] text-slate">
                      {k.tahunAkademik} {labelSemesterAkademik(k.semester)} · {k.totalSks} SKS
                    </p>
                  </div>
                  <IconButton icon={Eye} label={`Tinjau KRS ${k.mahasiswa.nama}`} href={`/admin/krs/${k.id}`} />
                </li>
              ))}
            </ul>
          </>
        )}
        <Pagination page={page} limit={limit} total={total} />
      </Card>
    </>
  );
}
