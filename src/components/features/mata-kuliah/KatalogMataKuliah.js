'use client';

import { useCallback } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import FilterSelect from '@/components/ui/FilterSelect';
import ListToolbar from '@/components/ui/ListToolbar';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import { useUrlParams } from '@/components/ui/useUrlParams';

const OPSI_FILTER_SEMESTER = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: String(n), label: String(n) }));

// P-31: katalog read-only dalam grid kartu 3 → 2 → 1 kolom.
export default function KatalogMataKuliah({ data, page, limit, total, diKrs }) {
  const url = useUrlParams();
  const adaFilter = ['q', 'semester'].some((k) => url.get(k));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const reset = () => url.set({ q: null, semester: null });
  const sudahDipilih = new Set(diKrs);

  return (
    <>
      <PageHeader eyebrow="Akademik" title="Mata Kuliah" description="Daftar mata kuliah yang tersedia. Pemilihan mata kuliah dilakukan di halaman KRS." />
      <Card className="mb-4 overflow-hidden">
        <ListToolbar adaFilter={adaFilter} onReset={reset}>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari kode atau nama…" />
          <FilterSelect label="Semester" value={url.get('semester')} onChange={(v) => url.set({ semester: v })} options={OPSI_FILTER_SEMESTER} />
        </ListToolbar>
      </Card>

      {data.length === 0 ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title={adaFilter ? 'Tidak ada mata kuliah yang cocok.' : 'Belum ada mata kuliah'}
            action={adaFilter && <Button variant="secondary" onClick={reset}>Reset filter</Button>}
          />
        </Card>
      ) : (
        <>
          <ul className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${url.memuat ? 'opacity-60' : ''}`}>
            {data.map((mk) => (
              <li key={mk.id}>
                <Card className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.06em] text-gold-700">{mk.kode}</span>
                    <span className="text-[13px] text-slate">{mk.sks} SKS</span>
                  </div>
                  <h2 className="mt-2 flex-1 font-semibold">{mk.nama}</h2>
                  <p className="mt-3 text-[13px] text-slate">
                    Semester {mk.semester} · {mk.dosen.nama}
                  </p>
                  {sudahDipilih.has(mk.id) && (
                    <div className="mt-3">
                      <Badge variant="success" dot={false}>
                        <CheckCircle2 size={12} aria-hidden /> Ada di KRS Anda
                      </Badge>
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
          <Card className="mt-4 overflow-hidden">
            <Pagination page={page} limit={limit} total={total} />
          </Card>
        </>
      )}
    </>
  );
}
