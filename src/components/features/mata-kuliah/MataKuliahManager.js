'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import FilterSelect from '@/components/ui/FilterSelect';
import IconButton from '@/components/ui/IconButton';
import ListToolbar from '@/components/ui/ListToolbar';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import SortHeader from '@/components/ui/SortHeader';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';
import { useUrlParams } from '@/components/ui/useUrlParams';
import { panggilApi } from '@/lib/api/klien';
import FormMataKuliah from './FormMataKuliah';

const OPSI_FILTER_SEMESTER = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: String(n), label: String(n) }));

export default function MataKuliahManager({ data, page, limit, total, dosen }) {
  const router = useRouter();
  const toast = useToast();
  const url = useUrlParams();
  const [form, setForm] = useState(() => ({ open: url.get('tambah') === '1', mataKuliah: null }));
  // ?tambah=1 (dari Akses Cepat dashboard) membuka form tambah; parameter dibersihkan saat form ditutup.
  const tutupForm = () => {
    setForm({ open: false, mataKuliah: null });
    if (url.get('tambah')) url.set({ tambah: null }, { resetPage: false });
  };
  const [hapus, setHapus] = useState({ target: null, proses: false, error: '' });

  const adaFilter = ['q', 'semester', 'dosenId'].some((k) => url.get(k));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const reset = () => url.set({ q: null, semester: null, dosenId: null });
  const bukaForm = (mataKuliah = null) => setForm({ open: true, mataKuliah });
  const tutupHapus = () => setHapus({ target: null, proses: false, error: '' });
  const belumAdaDosen = dosen.length === 0;

  async function konfirmasiHapus() {
    setHapus((h) => ({ ...h, proses: true, error: '' }));
    const res = await panggilApi(`/api/mata-kuliah/${hapus.target.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast(`Mata kuliah ${hapus.target.kode} berhasil dihapus.`);
      tutupHapus();
      router.refresh();
      return;
    }
    setHapus((h) => ({ ...h, proses: false, error: res.error.message }));
  }

  const tombolTambah = (
    <Button onClick={() => bukaForm()} disabled={belumAdaDosen} title={belumAdaDosen ? 'Tambahkan dosen terlebih dahulu' : undefined}>
      <Plus size={16} aria-hidden /> Tambah Mata Kuliah
    </Button>
  );

  const aksi = (mk) => (
    <div className="flex justify-end gap-1">
      <IconButton icon={Pencil} label={`Edit ${mk.kode}`} onClick={() => bukaForm(mk)} />
      <IconButton icon={Trash2} label={`Hapus ${mk.kode}`} danger onClick={() => setHapus({ target: mk, proses: false, error: '' })} />
    </div>
  );

  return (
    <>
      <PageHeader eyebrow="Data Master" title="Mata Kuliah" actions={tombolTambah} />
      <Card className="overflow-hidden">
        <ListToolbar adaFilter={adaFilter} onReset={reset}>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari kode atau nama…" />
          <FilterSelect label="Semester" value={url.get('semester')} onChange={(v) => url.set({ semester: v })} options={OPSI_FILTER_SEMESTER} />
          <FilterSelect label="Dosen" value={url.get('dosenId')} onChange={(v) => url.set({ dosenId: v })} options={dosen.map((d) => ({ value: String(d.id), label: d.nama }))} />
        </ListToolbar>

        {data.length === 0 ? (
          adaFilter ? (
            <EmptyState icon={BookOpen} title="Data tidak ditemukan" description="Tidak ada mata kuliah yang cocok dengan pencarian." action={<Button variant="secondary" onClick={reset}>Reset filter</Button>} />
          ) : (
            <EmptyState icon={BookOpen} title="Belum ada mata kuliah" description={belumAdaDosen ? 'Tambahkan dosen terlebih dahulu.' : undefined} action={tombolTambah} />
          )
        ) : (
          <>
            <div className="max-md:hidden">
              <Table redup={url.memuat}>
                <Thead>
                  <SortHeader kolom="kode" label="Kode" bawaan="kode" />
                  <SortHeader kolom="nama" label="Nama Mata Kuliah" bawaan="kode" />
                  <SortHeader kolom="sks" label="SKS" bawaan="kode" align="right" />
                  <SortHeader kolom="semester" label="Semester" bawaan="kode" />
                  <Th>Dosen Pengampu</Th>
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {data.map((mk) => (
                    <Tr key={mk.id}>
                      <Td className="font-medium">{mk.kode}</Td>
                      <Td>{mk.nama}</Td>
                      <Td align="right">{mk.sks}</Td>
                      <Td>{mk.semester}</Td>
                      <Td>{mk.dosen.nama}</Td>
                      <Td align="right">{aksi(mk)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className={`divide-y divide-hairline md:hidden ${url.memuat ? 'opacity-60' : ''}`}>
              {data.map((mk) => (
                <li key={mk.id} className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="flex justify-between gap-2 font-semibold">
                      <span>{mk.kode}</span>
                      <span className="text-[13px] font-normal text-slate">{mk.sks} SKS</span>
                    </p>
                    <p className="mt-1">{mk.nama}</p>
                    <p className="text-[13px] text-slate">
                      Smt {mk.semester} · {mk.dosen.nama}
                    </p>
                  </div>
                  {aksi(mk)}
                </li>
              ))}
            </ul>
          </>
        )}
        <Pagination page={page} limit={limit} total={total} />
      </Card>

      <FormMataKuliah
        open={form.open}
        mataKuliah={form.mataKuliah}
        dosen={dosen}
        onClose={tutupForm}
        onSaved={() => {
          tutupForm();
          router.refresh();
        }}
      />
      <ConfirmDialog
        open={Boolean(hapus.target)}
        onClose={tutupHapus}
        loading={hapus.proses}
        error={hapus.error}
        title="Hapus mata kuliah?"
        description={
          hapus.target && (
            <>
              Hapus mata kuliah <strong className="text-navy-900">{hapus.target.kode} {hapus.target.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
            </>
          )
        }
        onConfirm={hapus.error ? undefined : konfirmasiHapus}
      />
    </>
  );
}
