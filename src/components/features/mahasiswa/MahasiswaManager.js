'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { StatusMahasiswa } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';
import { useUrlParams } from '@/components/ui/useUrlParams';
import { panggilApi } from '@/lib/api/klien';
import { PROGRAM_STUDI } from '@/lib/config';
import { LABEL_STATUS_MAHASISWA, STATUS_MAHASISWA } from '@/lib/validation/master';
import FormMahasiswa from './FormMahasiswa';

export default function MahasiswaManager({ data, page, limit, total, opsiAngkatan }) {
  const router = useRouter();
  const toast = useToast();
  const url = useUrlParams();
  const [form, setForm] = useState(() => ({ open: url.get('tambah') === '1', mahasiswa: null }));
  // ?tambah=1 (dari Akses Cepat dashboard) membuka form tambah; parameter dibersihkan saat form ditutup.
  const tutupForm = () => {
    setForm({ open: false, mahasiswa: null });
    if (url.get('tambah')) url.set({ tambah: null }, { resetPage: false });
  };
  const [hapus, setHapus] = useState({ target: null, proses: false, error: '', punyaKrs: false });

  const adaFilter = ['q', 'programStudi', 'angkatan', 'status'].some((k) => url.get(k));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const reset = () => url.set({ q: null, programStudi: null, angkatan: null, status: null });

  const bukaForm = (mahasiswa = null) => setForm({ open: true, mahasiswa });
  const tutupHapus = () => setHapus({ target: null, proses: false, error: '', punyaKrs: false });

  async function konfirmasiHapus() {
    setHapus((h) => ({ ...h, proses: true, error: '' }));
    const res = await panggilApi(`/api/mahasiswa/${hapus.target.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast(`Mahasiswa ${hapus.target.nama} berhasil dihapus.`);
      tutupHapus();
      router.refresh();
      return;
    }
    setHapus((h) => ({ ...h, proses: false, punyaKrs: res.status === 409, error: res.status === 409 ? '' : res.error.message }));
  }

  const aksi = (m) => (
    <div className="flex justify-end gap-1">
      <IconButton icon={Eye} label={`Detail ${m.nama}`} href={`/admin/mahasiswa/${m.id}`} />
      <IconButton icon={Pencil} label={`Edit ${m.nama}`} onClick={() => bukaForm(m)} />
      <IconButton icon={Trash2} label={`Hapus ${m.nama}`} danger onClick={() => setHapus({ target: m, proses: false, error: '', punyaKrs: false })} />
    </div>
  );

  return (
    <>
      <PageHeader
        eyebrow="Data Master"
        title="Mahasiswa"
        actions={
          <Button onClick={() => bukaForm()}>
            <Plus size={16} aria-hidden /> Tambah Mahasiswa
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <ListToolbar adaFilter={adaFilter} onReset={reset}>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari NIM atau nama…" />
          <FilterSelect label="Program Studi" value={url.get('programStudi')} onChange={(v) => url.set({ programStudi: v })} options={PROGRAM_STUDI.map((p) => ({ value: p, label: p }))} />
          <FilterSelect label="Angkatan" value={url.get('angkatan')} onChange={(v) => url.set({ angkatan: v })} options={opsiAngkatan.map((a) => ({ value: String(a), label: String(a) }))} />
          <FilterSelect label="Status" value={url.get('status')} onChange={(v) => url.set({ status: v })} options={STATUS_MAHASISWA.map((s) => ({ value: s, label: LABEL_STATUS_MAHASISWA[s] }))} />
        </ListToolbar>

        {data.length === 0 ? (
          adaFilter ? (
            <EmptyState icon={GraduationCap} title="Data tidak ditemukan" description="Tidak ada mahasiswa yang cocok dengan pencarian." action={<Button variant="secondary" onClick={reset}>Reset filter</Button>} />
          ) : (
            <EmptyState icon={GraduationCap} title="Belum ada data mahasiswa" action={<Button onClick={() => bukaForm()}>Tambah Mahasiswa</Button>} />
          )
        ) : (
          <>
            <div className="max-md:hidden">
              <Table redup={url.memuat}>
                <Thead>
                  <SortHeader kolom="nim" label="NIM" bawaan="nim" />
                  <SortHeader kolom="nama" label="Nama" bawaan="nim" />
                  <Th>Program Studi</Th>
                  <SortHeader kolom="angkatan" label="Angkatan" bawaan="nim" />
                  <Th>Status</Th>
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {data.map((m) => (
                    <Tr key={m.id}>
                      <Td className="font-medium tabular-nums">{m.nim}</Td>
                      <Td>{m.nama}</Td>
                      <Td>{m.programStudi}</Td>
                      <Td className="tabular-nums">{m.angkatan}</Td>
                      <Td>
                        <StatusMahasiswa status={m.status} />
                      </Td>
                      <Td align="right">{aksi(m)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className={`divide-y divide-hairline md:hidden ${url.memuat ? 'opacity-60' : ''}`}>
              {data.map((m) => (
                <li key={m.id} className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold tabular-nums">{m.nim}</span>
                      <StatusMahasiswa status={m.status} />
                    </div>
                    <p className="mt-1">{m.nama}</p>
                    <p className="text-[13px] text-slate">
                      {m.programStudi} · {m.angkatan}
                    </p>
                  </div>
                  {aksi(m)}
                </li>
              ))}
            </ul>
          </>
        )}
        <Pagination page={page} limit={limit} total={total} />
      </Card>

      <FormMahasiswa
        open={form.open}
        mahasiswa={form.mahasiswa}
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
        variant={hapus.punyaKrs ? 'warning' : 'danger'}
        title={hapus.punyaKrs ? 'Tidak dapat dihapus' : 'Hapus mahasiswa?'}
        description={
          hapus.target &&
          (hapus.punyaKrs ? (
            'Mahasiswa ini memiliki riwayat KRS sehingga tidak dapat dihapus. Ubah status menjadi Nonaktif?'
          ) : (
            <>
              Hapus mahasiswa <strong className="text-navy-900">{hapus.target.nama} ({hapus.target.nim})</strong>? Akun login juga akan dihapus. Tindakan ini tidak dapat dibatalkan.
            </>
          ))
        }
        onConfirm={konfirmasiHapus}
        extraAction={
          hapus.punyaKrs && (
            <Button
              onClick={() => {
                const target = hapus.target;
                tutupHapus();
                bukaForm({ ...target, status: 'NONAKTIF' });
              }}
            >
              Ubah ke Nonaktif
            </Button>
          )
        }
      />
    </>
  );
}
