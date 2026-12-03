'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Pencil, Plus, Presentation, Trash2 } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import IconButton from '@/components/ui/IconButton';
import ListToolbar from '@/components/ui/ListToolbar';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import SortHeader from '@/components/ui/SortHeader';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';
import { useUrlParams } from '@/components/ui/useUrlParams';
import { panggilApi } from '@/lib/api/klien';
import DrawerDosen from './DrawerDosen';
import FormDosen from './FormDosen';

export default function DosenManager({ data, page, limit, total }) {
  const router = useRouter();
  const toast = useToast();
  const url = useUrlParams();
  const [form, setForm] = useState({ open: false, dosen: null });
  const [detailId, setDetailId] = useState(null);
  const [hapus, setHapus] = useState({ target: null, proses: false, error: '', masihMengampu: false });

  const adaFilter = Boolean(url.get('q'));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const reset = () => url.set({ q: null });
  const bukaForm = (dosen = null) => setForm({ open: true, dosen });
  const tutupHapus = () => setHapus({ target: null, proses: false, error: '', masihMengampu: false });

  async function konfirmasiHapus() {
    setHapus((h) => ({ ...h, proses: true, error: '' }));
    const res = await panggilApi(`/api/dosen/${hapus.target.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast(`Dosen ${hapus.target.nama} berhasil dihapus.`);
      tutupHapus();
      router.refresh();
      return;
    }
    setHapus((h) => ({ ...h, proses: false, error: res.error.message, masihMengampu: res.status === 409 && h.target.jumlahMk > 0 }));
  }

  const aksi = (d) => (
    <div className="flex justify-end gap-1">
      <IconButton icon={Eye} label={`Detail ${d.nama}`} onClick={() => setDetailId(d.id)} />
      <IconButton icon={Pencil} label={`Edit ${d.nama}`} onClick={() => bukaForm(d)} />
      <IconButton icon={Trash2} label={`Hapus ${d.nama}`} danger onClick={() => setHapus({ target: d, proses: false, error: '', masihMengampu: false })} />
    </div>
  );

  return (
    <>
      <PageHeader
        eyebrow="Data Master"
        title="Dosen"
        actions={
          <Button onClick={() => bukaForm()}>
            <Plus size={16} aria-hidden /> Tambah Dosen
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <ListToolbar adaFilter={adaFilter} onReset={reset}>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari NIDN atau nama…" />
        </ListToolbar>

        {data.length === 0 ? (
          adaFilter ? (
            <EmptyState icon={Presentation} title="Data tidak ditemukan" description="Tidak ada dosen yang cocok dengan pencarian." action={<Button variant="secondary" onClick={reset}>Reset filter</Button>} />
          ) : (
            <EmptyState icon={Presentation} title="Belum ada data dosen" action={<Button onClick={() => bukaForm()}>Tambah Dosen</Button>} />
          )
        ) : (
          <>
            <div className="max-md:hidden">
              <Table redup={url.memuat}>
                <Thead>
                  <SortHeader kolom="nidn" label="NIDN" bawaan="nama" />
                  <SortHeader kolom="nama" label="Nama" bawaan="nama" />
                  <Th>Email</Th>
                  <SortHeader kolom="jumlahMk" label="MK Diampu" bawaan="nama" align="right" />
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {data.map((d) => (
                    <Tr key={d.id}>
                      <Td className="font-medium tabular-nums">{d.nidn}</Td>
                      <Td>{d.nama}</Td>
                      <Td className="text-slate">{d.email}</Td>
                      <Td align="right">{d.jumlahMk}</Td>
                      <Td align="right">{aksi(d)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className={`divide-y divide-hairline md:hidden ${url.memuat ? 'opacity-60' : ''}`}>
              {data.map((d) => (
                <li key={d.id} className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{d.nama}</p>
                    <p className="text-[13px] tabular-nums text-slate">NIDN {d.nidn}</p>
                    <p className="truncate text-[13px] text-slate">
                      {d.email} · {d.jumlahMk} MK
                    </p>
                  </div>
                  {aksi(d)}
                </li>
              ))}
            </ul>
          </>
        )}
        <Pagination page={page} limit={limit} total={total} />
      </Card>

      <FormDosen
        open={form.open}
        dosen={form.dosen}
        onClose={() => setForm({ open: false, dosen: null })}
        onSaved={() => {
          setForm({ open: false, dosen: null });
          router.refresh();
        }}
      />
      <DrawerDosen dosenId={detailId} onClose={() => setDetailId(null)} />
      <ConfirmDialog
        open={Boolean(hapus.target)}
        onClose={tutupHapus}
        loading={hapus.proses}
        error={hapus.masihMengampu ? '' : hapus.error}
        variant={hapus.masihMengampu ? 'warning' : 'danger'}
        title={hapus.masihMengampu ? 'Tidak dapat dihapus' : 'Hapus dosen?'}
        description={
          hapus.target &&
          (hapus.masihMengampu ? (
            hapus.error
          ) : (
            <>
              Hapus dosen <strong className="text-navy-900">{hapus.target.nama}</strong>? Akun login juga akan dihapus. Tindakan ini tidak dapat dibatalkan.
            </>
          ))
        }
        onConfirm={konfirmasiHapus}
        extraAction={
          hapus.masihMengampu && (
            <Button href={`/admin/mata-kuliah?dosenId=${hapus.target.id}`} onClick={tutupHapus}>
              Lihat mata kuliah
            </Button>
          )
        }
      />
    </>
  );
}
