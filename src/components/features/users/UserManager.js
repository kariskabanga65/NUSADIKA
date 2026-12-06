'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, UserCog } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Badge from '@/components/ui/Badge';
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
import { StatusAkun } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import Toggle from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { useUrlParams } from '@/components/ui/useUrlParams';
import { panggilApi } from '@/lib/api/klien';
import { tanggal } from '@/lib/format';
import { LABEL_ROLE } from '@/lib/roles';
import FormResetPassword from './FormResetPassword';

const OPSI_ROLE = Object.entries(LABEL_ROLE).map(([value, label]) => ({ value, label }));
const OPSI_AKTIF = [
  { value: 'true', label: 'Aktif' },
  { value: 'false', label: 'Nonaktif' },
];
const PESAN_DIRI = 'Anda tidak dapat menonaktifkan akun sendiri.';

function RoleBadge({ role }) {
  return (
    <Badge dot={false} variant={role === 'ADMIN' ? 'admin' : 'outline'}>
      {LABEL_ROLE[role]}
    </Badge>
  );
}

export default function UserManager({ data, page, limit, total, userIdSaya }) {
  const router = useRouter();
  const toast = useToast();
  const url = useUrlParams();
  const [ubah, setUbah] = useState({ target: null, proses: false, error: '' });
  const [reset, setReset] = useState(null);
  const [sementara, setSementara] = useState({});

  // Tampilan sementara dipertahankan sampai data server yang baru tiba (mencegah toggle berkedip balik).
  const [dataLama, setDataLama] = useState(data);
  if (dataLama !== data) {
    setDataLama(data);
    setSementara({});
  }

  const adaFilter = Boolean(url.get('q') || url.get('role') || url.get('aktif'));
  const cari = useCallback((q) => url.set({ q }), [url]);
  const resetFilter = () => url.set({ q: null, role: null, aktif: null });
  const statusTampil = (u) => sementara[u.id] ?? u.isActive;

  async function simpanStatus(akun, aktifBaru) {
    setUbah((s) => ({ ...s, proses: true, error: '' }));
    setSementara((m) => ({ ...m, [akun.id]: aktifBaru }));
    const res = await panggilApi(`/api/users/${akun.id}`, { method: 'PATCH', body: { isActive: aktifBaru } });
    if (res.ok) {
      toast(aktifBaru ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.');
      setUbah({ target: null, proses: false, error: '' });
      router.refresh();
    } else {
      toast(res.error.message, 'danger');
      setUbah({ target: null, proses: false, error: '' });
      setSementara((m) => {
        const { [akun.id]: _, ...sisa } = m;
        return sisa;
      });
    }
  }

  // Menonaktifkan perlu konfirmasi; mengaktifkan langsung disimpan.
  const klikToggle = (akun, nilai) => (nilai ? simpanStatus(akun, true) : setUbah({ target: akun, proses: false, error: '' }));

  const kontrol = (u) => {
    const diri = u.id === userIdSaya;
    return (
      <div className="flex shrink-0 items-center justify-end gap-3">
        <Toggle
          checked={statusTampil(u)}
          onChange={(v) => klikToggle(u, v)}
          disabled={(diri && statusTampil(u)) || Boolean(sementara[u.id] !== undefined)}
          label={`${statusTampil(u) ? 'Nonaktifkan' : 'Aktifkan'} akun ${u.email}`}
          title={diri ? PESAN_DIRI : undefined}
        />
        <IconButton icon={KeyRound} label={`Reset password ${u.email}`} onClick={() => setReset(u)} />
      </div>
    );
  };

  return (
    <>
      <PageHeader eyebrow="Sistem" title="Pengguna" description="Akun dosen dan mahasiswa dibuat bersama datanya di menu Data Master." />
      <Card className="overflow-hidden">
        <ListToolbar adaFilter={adaFilter} onReset={resetFilter}>
          <SearchInput value={url.get('q')} onChange={cari} placeholder="Cari email atau nama…" />
          <FilterSelect label="Role" value={url.get('role')} onChange={(v) => url.set({ role: v })} options={OPSI_ROLE} />
          <FilterSelect label="Status Akun" value={url.get('aktif')} onChange={(v) => url.set({ aktif: v })} options={OPSI_AKTIF} />
        </ListToolbar>

        {data.length === 0 ? (
          <EmptyState
            icon={UserCog}
            title="Tidak ada akun yang cocok."
            action={adaFilter && <Button variant="secondary" onClick={resetFilter}>Reset filter</Button>}
          />
        ) : (
          <>
            <div className="max-md:hidden">
              <Table redup={url.memuat}>
                <Thead>
                  <SortHeader kolom="email" label="Email" bawaan="email" />
                  <Th>Nama</Th>
                  <SortHeader kolom="role" label="Role" bawaan="email" />
                  <Th>Status Akun</Th>
                  <SortHeader kolom="dibuat" label="Dibuat" bawaan="email" />
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {data.map((u) => (
                    <Tr key={u.id}>
                      <Td className="font-medium">
                        {u.email}
                        {u.id === userIdSaya && <span className="ml-2 text-xs font-normal text-slate">(Anda)</span>}
                      </Td>
                      <Td>{u.nama}</Td>
                      <Td>
                        <RoleBadge role={u.role} />
                      </Td>
                      <Td>
                        <StatusAkun aktif={statusTampil(u)} />
                      </Td>
                      <Td className="text-slate">{tanggal(u.dibuat)}</Td>
                      <Td align="right">{kontrol(u)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className={`divide-y divide-hairline md:hidden ${url.memuat ? 'opacity-60' : ''}`}>
              {data.map((u) => (
                <li key={u.id} className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{u.nama}</p>
                    <p className="truncate text-[13px] text-slate">{u.email}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <RoleBadge role={u.role} />
                      <StatusAkun aktif={statusTampil(u)} />
                    </div>
                  </div>
                  {kontrol(u)}
                </li>
              ))}
            </ul>
          </>
        )}
        <Pagination page={page} limit={limit} total={total} />
      </Card>

      <ConfirmDialog
        open={Boolean(ubah.target)}
        onClose={() => !ubah.proses && setUbah({ target: null, proses: false, error: '' })}
        loading={ubah.proses}
        error={ubah.error}
        variant="warning"
        title="Nonaktifkan akun?"
        confirmLabel="Nonaktifkan"
        description={
          ubah.target && (
            <>
              Nonaktifkan akun <strong className="text-navy-900">{ubah.target.email}</strong>? Pengguna tidak dapat masuk sampai diaktifkan kembali.
            </>
          )
        }
        onConfirm={() => simpanStatus(ubah.target, false)}
      />
      <FormResetPassword akun={reset} onClose={() => setReset(null)} />
    </>
  );
}