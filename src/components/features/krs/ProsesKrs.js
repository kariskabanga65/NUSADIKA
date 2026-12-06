'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronLeft, ClipboardList, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import SksMeter from '@/components/ui/SksMeter';
import { StatusKrs } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import Textarea from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { labelSemesterAkademik, tanggal } from '@/lib/format';

function Info({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-slate">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  );
}

// P-16: rincian KRS + panel keputusan (hanya bila DIAJUKAN).
export default function ProsesKrs({ krs }) {
  const router = useRouter();
  const toast = useToast();
  const [dialog, setDialog] = useState(null); // 'setujui' | 'tolak'
  const [catatan, setCatatan] = useState('');
  const [errorCatatan, setErrorCatatan] = useState('');
  const [error, setError] = useState('');
  const [proses, setProses] = useState(false);
  const m = krs.mahasiswa;

  const tutup = () => {
    if (proses) return;
    setDialog(null);
    setCatatan('');
    setError('');
    setErrorCatatan('');
  };

  async function kirim(status) {
    const isi = catatan.trim();
    if (status === 'DITOLAK') {
      if (!isi) return setErrorCatatan('Alasan penolakan wajib diisi.');
      if (isi.length > 500) return setErrorCatatan('Maksimal 500 karakter.');
    }
    setProses(true);
    setError('');
    const res = await panggilApi(`/api/krs/${krs.id}/status`, { method: 'PATCH', body: { status, catatan: isi } });
    setProses(false);
    if (res.ok) {
      setDialog(null);
      setCatatan('');
      toast(status === 'DISETUJUI' ? 'KRS disetujui.' : 'KRS ditolak.');
      router.refresh();
    } else if (res.status === 409) {
      setDialog(null);
      toast('KRS ini sudah diproses atau statusnya berubah.', 'danger');
      router.refresh();
    } else {
      setError(res.error.message);
    }
  }

  return (
    <>
      <nav aria-label="Kembali" className="mb-4">
        <Link href="/admin/krs" className="inline-flex items-center gap-1 text-[13px] text-slate hover:text-navy-900">
          <ChevronLeft size={14} aria-hidden /> KRS
        </Link>
      </nav>

      <Card className="mb-4 p-5 md:p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl font-semibold">{m.nama}</h1>
              <StatusKrs status={krs.status} />
            </div>
            <p className="mt-1 tabular-nums text-slate">
              <Link href={`/admin/mahasiswa/${m.id}`} className="hover:underline">{m.nim}</Link> · {m.programStudi}
            </p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <Info label="Periode">
                {krs.tahunAkademik} {labelSemesterAkademik(krs.semester)}
              </Info>
              <Info label="Diajukan">{tanggal(krs.tanggalPengajuan)}</Info>
              <Info label="Jumlah MK">{krs.detail.length}</Info>
            </dl>
          </div>
          <div className="md:w-64">
            <SksMeter nilai={krs.totalSks} />
          </div>
        </div>
      </Card>

      {krs.status === 'DRAFT' && <div className="mb-4"><Alert variant="info">Mahasiswa belum mengajukan KRS ini.</Alert></div>}
      {(krs.status === 'DISETUJUI' || krs.status === 'DITOLAK') && (
        <div className="mb-4">
          <Alert variant={krs.status === 'DISETUJUI' ? 'success' : 'danger'}>
            Diproses oleh {krs.diprosesOleh ?? '—'} pada {tanggal(krs.diprosesAt)}.
            {krs.status === 'DITOLAK' && krs.catatan && (
              <>
                {' '}Catatan: <strong>{krs.catatan}</strong>
              </>
            )}
          </Alert>
        </div>
      )}

      <Card className="overflow-hidden">
        {krs.detail.length === 0 ? (
          <EmptyState icon={ClipboardList} title="Belum ada mata kuliah dipilih." />
        ) : (
          <>
            <div className="max-md:hidden">
              <Table>
                <Thead>
                  <Th>Kode</Th>
                  <Th>Mata Kuliah</Th>
                  <Th align="right">SKS</Th>
                  <Th>Dosen</Th>
                </Thead>
                <tbody>
                  {krs.detail.map((d) => (
                    <Tr key={d.id}>
                      <Td className="font-medium">{d.mataKuliah.kode}</Td>
                      <Td>{d.mataKuliah.nama}</Td>
                      <Td align="right">{d.sks}</Td>
                      <Td>{d.mataKuliah.dosen.nama}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className="divide-y divide-hairline md:hidden">
              {krs.detail.map((d) => (
                <li key={d.id} className="flex justify-between gap-3 p-4">
                  <span className="min-w-0">
                    <span className="font-medium">{d.mataKuliah.kode}</span> {d.mataKuliah.nama}
                    <span className="block text-[13px] text-slate">{d.mataKuliah.dosen.nama}</span>
                  </span>
                  <span className="shrink-0 text-[13px] tabular-nums text-slate">{d.sks} SKS</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {krs.status === 'DIAJUKAN' && (
        <div className="sticky bottom-4 z-10 mt-4 rounded-lg border border-hairline bg-white/95 p-4 shadow-md backdrop-blur-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-slate">
              Tinjau daftar mata kuliah di atas sebelum mengambil keputusan.
            </p>
            <div className="flex items-center gap-2 max-sm:[&>*]:flex-1">
              <Button variant="danger-outline" onClick={() => setDialog('tolak')}>
                <X size={16} aria-hidden /> Tolak
              </Button>
              <Button onClick={() => setDialog('setujui')}>
                <Check size={16} aria-hidden /> Setujui
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={dialog === 'setujui'}
        variant="success"
        size="md"
        title="Setujui KRS?"
        confirmLabel="Ya, Setujui KRS"
        loadingLabel="Menyetujui…"
        loading={proses}
        error={error}
        onClose={tutup}
        onConfirm={() => kirim('DISETUJUI')}
        description={
          <div className="space-y-3">
            <p>
              Pastikan rencana studi berikut sudah sesuai sebelum disetujui:
            </p>
            <dl className="grid gap-2 rounded-md border border-hairline bg-ivory-50 p-3 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-slate">Mahasiswa</dt>
                <dd className="text-right font-medium text-navy-900">
                  {m.nama} <span className="tabular-nums text-slate">({m.nim})</span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate">Periode</dt>
                <dd className="text-right font-medium text-navy-900">
                  {krs.tahunAkademik} {labelSemesterAkademik(krs.semester)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate">Beban Studi</dt>
                <dd className="text-right font-semibold tabular-nums text-navy-900">
                  {krs.detail.length} mata kuliah · {krs.totalSks} SKS
                </dd>
              </div>
            </dl>
            <p className="text-xs text-slate">
              Setelah disetujui, KRS dikunci dan mahasiswa resmi terdaftar sebagai peserta mata kuliah pada periode ini.
            </p>
          </div>
        }
      />
      <ConfirmDialog
        open={dialog === 'tolak'}
        variant="reject"
        size="md"
        title="Tolak KRS?"
        confirmLabel="Tolak KRS"
        loadingLabel="Menolak…"
        loading={proses}
        error={error}
        onClose={tutup}
        onConfirm={() => kirim('DITOLAK')}
        description={
          <div className="space-y-3">
            <p>
              KRS <strong className="text-navy-900">{m.nama}</strong> ({krs.totalSks} SKS) akan dikembalikan ke mahasiswa untuk direvisi.
            </p>
            <Textarea
              label="Alasan penolakan"
              required
              maxLength={500}
              placeholder="Contoh: SKS melebihi batas atau mata kuliah prasyarat belum diambil."
              hint="Maksimal 500 karakter. Alasan ini akan terlihat oleh mahasiswa."
              value={catatan}
              error={errorCatatan}
              disabled={proses}
              onChange={(e) => {
                setCatatan(e.target.value);
                setErrorCatatan('');
              }}
            />
          </div>
        }
      />
    </>
  );
}