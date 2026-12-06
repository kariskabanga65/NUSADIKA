'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardList, Search, Send } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import SksMeter from '@/components/ui/SksMeter';
import { StatusKrs } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { MAKS_SKS } from '@/lib/config';
import { tanggal } from '@/lib/format';

const LABEL_STATUS_MHS = { CUTI: 'Cuti', LULUS: 'Lulus', NONAKTIF: 'Nonaktif' };

function BannerStatus({ krs, onRevisi, proses }) {
  if (krs.status === 'DRAFT') {
    // Setelah revisi, alasan penolakan sebelumnya masih tersimpan di catatan.
    if (krs.catatan) {
      return (
        <Alert variant="warning">
          Revisi KRS yang ditolak. Alasan penolakan: <strong>{krs.catatan}</strong>. Perbaiki pilihan Anda, lalu ajukan kembali.
        </Alert>
      );
    }
    return <Alert variant="info">KRS belum diajukan. Simpan dan ajukan sebelum batas waktu.</Alert>;
  }
  if (krs.status === 'DIAJUKAN') return <Alert variant="warning">KRS diajukan pada {tanggal(krs.tanggalPengajuan)} dan menunggu persetujuan.</Alert>;
  if (krs.status === 'DISETUJUI') return <Alert variant="success">KRS disetujui pada {tanggal(krs.diprosesAt)}.</Alert>;
  return (
    <Alert variant="danger">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span>
          KRS ditolak: <strong>{krs.catatan}</strong>
        </span>
        <Button size="sm" variant="danger-outline" onClick={onRevisi} loading={proses} loadingLabel="Memproses…">
          Revisi KRS
        </Button>
      </div>
    </Alert>
  );
}

function TabelReadOnly({ detail }) {
  if (!detail.length) return <EmptyState icon={ClipboardList} title="Belum ada mata kuliah dipilih." />;
  return (
    <Table>
      <Thead>
        <Th>Kode</Th>
        <Th>Mata Kuliah</Th>
        <Th align="right">SKS</Th>
        <Th>Dosen</Th>
      </Thead>
      <tbody>
        {detail.map((d) => (
          <Tr key={d.id}>
            <Td className="font-medium">{d.mataKuliah.kode}</Td>
            <Td>{d.mataKuliah.nama}</Td>
            <Td align="right">{d.sks}</Td>
            <Td>{d.mataKuliah.dosen.nama}</Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

// P-32: menyusun, menyimpan, mengajukan, dan merevisi KRS periode aktif.
export default function KrsPlanner({ krs, mataKuliah, labelPeriode, statusMahasiswa }) {
  const router = useRouter();
  const toast = useToast();
  const awal = useMemo(() => (krs ? krs.detail.map((d) => d.mataKuliah.id) : []), [krs]);
  const [pilihan, setPilihan] = useState(awal);
  const [cari, setCari] = useState('');
  const [semester, setSemester] = useState('');
  const [proses, setProses] = useState('');
  const [error, setError] = useState('');
  const [konfirmasi, setKonfirmasi] = useState(false);

  // Sinkron saat data server berubah (setelah router.refresh()).
  const [kunciAwal, setKunciAwal] = useState(awal);
  if (kunciAwal !== awal) {
    setKunciAwal(awal);
    setPilihan(awal);
  }

  const peta = useMemo(() => new Map(mataKuliah.map((mk) => [mk.id, mk])), [mataKuliah]);
  // SKS yang sudah tercatat di detail KRS dipakai untuk baris lama (riwayat), SKS terkini untuk pilihan baru.
  const sksTercatat = useMemo(() => new Map((krs?.detail ?? []).map((d) => [d.mataKuliah.id, d.sks])), [krs]);
  const sksDari = (id) => sksTercatat.get(id) ?? peta.get(id)?.sks ?? 0;
  const total = pilihan.reduce((t, id) => t + sksDari(id), 0);
  const berubah = pilihan.length !== awal.length || pilihan.some((id) => !awal.includes(id));

  const header = (
    <PageHeader
      eyebrow="Akademik"
      title={`KRS ${labelPeriode}`}
      actions={krs && <StatusKrs status={krs.status} />}
    />
  );

  if (statusMahasiswa !== 'AKTIF' && (!krs || krs.status === 'DRAFT' || krs.status === 'DITOLAK')) {
    return (
      <>
        {header}
        <Card>
          <EmptyState icon={ClipboardList} title="Pengisian KRS tidak tersedia" description={`Pengisian KRS tidak tersedia untuk status ${LABEL_STATUS_MHS[statusMahasiswa] ?? statusMahasiswa}.`} />
        </Card>
      </>
    );
  }

  async function aksi(nama, kerja) {
    setProses(nama);
    setError('');
    const res = await kerja();
    setProses('');
    if (res.status === 409) {
      toast(res.error.message, 'danger');
      router.refresh();
    } else if (!res.ok) {
      setError(res.error.message);
    }
    return res.ok;
  }

  const mulai = () =>
    aksi('mulai', async () => {
      const res = await panggilApi('/api/krs', { method: 'POST' });
      if (res.ok || res.status === 409) router.refresh();
      return res.status === 409 ? { ok: true } : res;
    });

  const simpan = () => panggilApi(`/api/krs/${krs.id}`, { method: 'PUT', body: { mataKuliahIds: pilihan } });

  async function simpanDraft() {
    if (await aksi('simpan', simpan)) {
      toast('Draft KRS tersimpan.');
      router.refresh();
    }
  }

  async function ajukan() {
    const berhasil = await aksi('ajukan', async () => {
      if (berubah) {
        const res = await simpan();
        if (!res.ok) return res;
      }
      return panggilApi(`/api/krs/${krs.id}/status`, { method: 'PATCH', body: { status: 'DIAJUKAN' } });
    });
    setKonfirmasi(false);
    if (berhasil) {
      toast('KRS berhasil diajukan.');
      router.refresh();
    }
  }

  async function revisi() {
    if (await aksi('revisi', () => panggilApi(`/api/krs/${krs.id}/status`, { method: 'PATCH', body: { status: 'DRAFT' } }))) {
      toast('KRS dikembalikan ke Draft. Silakan perbaiki pilihan Anda.', 'info');
      router.refresh();
    }
  }

  if (!krs) {
    return (
      <>
        {header}
        <Card>
          <EmptyState
            icon={ClipboardList}
            title="Anda belum mengisi KRS periode ini"
            description={`Mulai susun rencana studi ${labelPeriode}. Batas maksimal ${MAKS_SKS} SKS.`}
            action={
              <Button onClick={mulai} loading={proses === 'mulai'} loadingLabel="Memproses…">
                Mulai Isi KRS
              </Button>
            }
          />
          {error && <div className="px-6 pb-6"><Alert variant="danger">{error}</Alert></div>}
        </Card>
      </>
    );
  }

  if (krs.status !== 'DRAFT') {
    return (
      <>
        {header}
        <div className="mb-4">
          <BannerStatus krs={krs} onRevisi={revisi} proses={proses === 'revisi'} />
        </div>
        {error && <div className="mb-4"><Alert variant="danger">{error}</Alert></div>}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
            <h2 className="font-semibold">Mata kuliah diambil</h2>
            <span className="text-[13px] tabular-nums text-slate">
              {krs.detail.length} MK · {krs.totalSks} SKS
            </span>
          </div>
          <TabelReadOnly detail={krs.detail} />
        </Card>
      </>
    );
  }

  const kata = cari.trim().toLowerCase();
  const tampil = mataKuliah.filter(
    (mk) => (!semester || mk.semester === Number(semester)) && (!kata || mk.kode.toLowerCase().includes(kata) || mk.nama.toLowerCase().includes(kata)),
  );
  const ubahPilihan = (id) => setPilihan((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const sisa = MAKS_SKS - total;
  const terkunci = Boolean(proses);

  return (
    <>
      {header}
      <div className="mb-4">
        <BannerStatus krs={krs} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex flex-col gap-2 border-b border-hairline p-4 sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden />
              <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari kode atau nama…" aria-label="Cari mata kuliah" className="h-12 w-full rounded-md border border-slate-400 bg-white pl-9 pr-3 text-base md:h-10 md:text-sm" />
            </div>
            <select value={semester} onChange={(e) => setSemester(e.target.value)} aria-label="Filter semester" className="h-12 rounded-md border border-slate-400 bg-white px-3 text-base md:h-10 md:text-sm">
              <option value="">Semester: Semua</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  Semester: {n}
                </option>
              ))}
            </select>
          </div>
          {tampil.length === 0 ? (
            <EmptyState icon={Search} title="Tidak ada mata kuliah yang cocok." />
          ) : (
            <ul className="divide-y divide-hairline">
              {tampil.map((mk) => {
                const dipilih = pilihan.includes(mk.id);
                const melebihi = !dipilih && mk.sks > sisa;
                return (
                  <li key={mk.id}>
                    <label
                      title={melebihi ? `Melebihi batas ${MAKS_SKS} SKS (sisa ${Math.max(sisa, 0)} SKS)` : undefined}
                      className={`flex items-start gap-3 px-4 py-3 ${melebihi || terkunci ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-ivory-50'} ${dipilih ? 'bg-ivory-50' : ''}`}
                    >
                      <input type="checkbox" checked={dipilih} disabled={melebihi || terkunci} onChange={() => ubahPilihan(mk.id)} className="mt-1 size-4 accent-navy-900" />
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-2">
                          <span className="font-medium">
                            {mk.kode} · {mk.nama}
                          </span>
                          <span className="shrink-0 text-[13px] tabular-nums text-slate">{mk.sks} SKS</span>
                        </span>
                        <span className="block text-[13px] text-slate">
                          Semester {mk.semester} · {mk.dosen.nama}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="order-first p-5 lg:sticky lg:top-24 lg:order-none">
          <h2 className="font-serif text-lg font-semibold">Rencana Studi</h2>
          <div className="mt-4">
            <SksMeter nilai={total} />
          </div>
          {pilihan.length === 0 ? (
            <p className="mt-4 text-slate">Belum ada mata kuliah dipilih.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {pilihan.map((id) => (
                <li key={id} className="flex justify-between gap-2 text-[13px]">
                  <span className="min-w-0 truncate">
                    <span className="font-medium">{peta.get(id)?.kode}</span> {peta.get(id)?.nama}
                  </span>
                  <span className="shrink-0 tabular-nums text-slate">{sksDari(id)} SKS</span>
                </li>
              ))}
            </ul>
          )}
          {berubah && <p className="mt-4 text-xs font-medium text-gold-700">Perubahan belum disimpan.</p>}
          {error && (
            <div className="mt-4">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}
          <div className="mt-5 flex flex-col gap-2">
            <Button variant="secondary" onClick={simpanDraft} disabled={!berubah || terkunci} loading={proses === 'simpan'} loadingLabel="Menyimpan…">
              Simpan Draft
            </Button>
            <Button onClick={() => setKonfirmasi(true)} disabled={pilihan.length === 0 || total > MAKS_SKS || terkunci}>
              <Send size={16} aria-hidden /> Ajukan KRS
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={konfirmasi}
        variant="warning"
        title="Ajukan KRS?"
        confirmLabel="Ajukan"
        loading={proses === 'ajukan'}
        onClose={() => setKonfirmasi(false)}
        onConfirm={ajukan}
        description={
          <>
            <p>
              Anda mengajukan <strong className="text-navy-900">{pilihan.length} mata kuliah ({total} SKS)</strong>. Setelah diajukan, KRS tidak dapat diubah sampai diproses.
            </p>
            <ul className="mt-3 list-inside list-disc text-[13px]">
              {pilihan.map((id) => (
                <li key={id}>
                  {peta.get(id)?.kode} {peta.get(id)?.nama}
                </li>
              ))}
            </ul>
          </>
        }
      />
    </>
  );
}