'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Search, Users } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { GradeChip } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { panggilApi } from '@/lib/api/klien';
import { angka2, tanggal } from '@/lib/format';
import { hurufPratinjau, parseNilai } from '@/lib/validation/nilai';
import UrlFilter from './UrlFilter';

const keTeks = (p) => (p.nilai ? String(p.nilai.angka).replace('.', ',') : '');

export default function GradeTable({ mataKuliah, peserta, ringkasan, periode, opsiPeriode }) {
  const router = useRouter();
  const toast = useToast();
  const [teks, setTeks] = useState(() => Object.fromEntries(peserta.map((p) => [p.detailKrsId, keTeks(p)])));
  const [errorBaris, setErrorBaris] = useState({});
  const [cari, setCari] = useState('');
  const [hanyaBelum, setHanyaBelum] = useState(false);
  const [proses, setProses] = useState(false);
  // Baris yang gagal disimpan: isian dan pesan errornya dipertahankan setelah data server dimuat ulang.
  const [tertahan, setTertahan] = useState({});
  const refs = useRef({});

  // Data server baru (setelah simpan/ganti periode) → reset isian.
  const [sumber, setSumber] = useState(peserta);
  if (sumber !== peserta) {
    setSumber(peserta);
    const awal = Object.fromEntries(peserta.map((p) => [p.detailKrsId, keTeks(p)]));
    const errs = {};
    for (const [id, sisa] of Object.entries(tertahan)) {
      if (id in awal) {
        awal[id] = sisa.teks;
        errs[id] = sisa.error;
      }
    }
    setTeks(awal);
    setErrorBaris(errs);
  }

  const berubah = useMemo(
    () => peserta.filter((p) => {
      const t = (teks[p.detailKrsId] ?? '').trim();
      if (!p.nilai) return t !== '';
      const { nilai } = parseNilai(t);
      return t === '' ? false : nilai !== p.nilai.angka;
    }),
    [peserta, teks],
  );

  useEffect(() => {
    if (!berubah.length) return;
    const cegah = (e) => e.preventDefault();
    window.addEventListener('beforeunload', cegah);
    return () => window.removeEventListener('beforeunload', cegah);
  }, [berubah.length]);

  const kata = cari.trim().toLowerCase();
  const tampil = peserta.filter(
    (p) => (!hanyaBelum || !p.nilai) && (!kata || p.nim.includes(kata) || p.nama.toLowerCase().includes(kata)),
  );

  function pindah(i, arah) {
    const berikut = tampil[i + arah];
    if (berikut) refs.current[berikut.detailKrsId]?.focus();
  }

  async function simpan() {
    const errors = {};
    const baru = [];
    const ubah = [];
    for (const p of berubah) {
      const { nilai, error } = parseNilai(teks[p.detailKrsId]);
      if (error) errors[p.detailKrsId] = error;
      else if (p.nilai) ubah.push({ id: p.nilai.id, detailKrsId: p.detailKrsId, nilaiAngka: nilai });
      else baru.push({ detailKrsId: p.detailKrsId, nilaiAngka: nilai });
    }
    setErrorBaris(errors);
    if (Object.keys(errors).length) return;

    setTertahan({});
    setProses(true);
    let tersimpan = 0;
    const gagal = {};
    if (baru.length) {
      const res = await panggilApi('/api/nilai', { method: 'POST', body: { items: baru } });
      if (res.ok) tersimpan += baru.length;
      else Object.assign(gagal, res.error.fields ?? Object.fromEntries(baru.map((b) => [b.detailKrsId, res.error.message])));
    }
    for (const u of ubah) {
      const res = await panggilApi(`/api/nilai/${u.id}`, { method: 'PUT', body: { nilaiAngka: u.nilaiAngka } });
      if (res.ok) tersimpan += 1;
      else gagal[u.detailKrsId] = res.error.message;
    }
    setProses(false);
    if (tersimpan) toast(`${tersimpan} nilai tersimpan.`);
    if (Object.keys(gagal).length) {
      toast('Sebagian nilai tidak dapat disimpan. Periksa baris yang ditandai.', 'danger');
      setErrorBaris(gagal);
      setTertahan(Object.fromEntries(Object.entries(gagal).map(([id, error]) => [id, { teks: teks[id] ?? '', error }])));
    }
    router.refresh();
  }

  const batal = () => {
    setTeks(Object.fromEntries(peserta.map((p) => [p.detailKrsId, keTeks(p)])));
    setErrorBaris({});
    setTertahan({});
  };

  const status = (p) => {
    if (berubah.includes(p)) return <span className="text-xs font-medium text-gold-700">Diubah</span>;
    if (p.nilai) return <span className="text-xs text-success">Tersimpan</span>;
    return <span className="text-xs italic text-slate">Belum dinilai</span>;
  };

  return (
    <>
      <nav aria-label="Kembali" className="mb-4">
        <Link href="/dosen/mata-kuliah" className="inline-flex items-center gap-1 text-[13px] text-slate hover:text-navy-900">
          <ChevronLeft size={14} aria-hidden /> Mata Kuliah Saya
        </Link>
      </nav>

      <Card className="mb-4 p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] text-gold-700">{mataKuliah.kode}</p>
            <h1 className="mt-1 font-serif text-2xl font-semibold">{mataKuliah.nama}</h1>
            <p className="mt-1 text-slate">
              {mataKuliah.sks} SKS · Semester {mataKuliah.semester}
            </p>
          </div>
          <UrlFilter nama="periode" label="Periode" wajib value={periode} options={opsiPeriode} />
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-hairline pt-4">
          <div>
            <dt className="text-xs text-slate">Peserta</dt>
            <dd className="font-serif text-2xl font-semibold tabular-nums">{ringkasan.jumlahPeserta}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate">Sudah dinilai</dt>
            <dd className="font-serif text-2xl font-semibold tabular-nums">{ringkasan.sudahDinilai}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate">Rata-rata</dt>
            <dd className="font-serif text-2xl font-semibold tabular-nums">{angka2(ringkasan.rataRata)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="overflow-hidden">
        {peserta.length === 0 ? (
          <EmptyState icon={Users} title="Belum ada peserta pada periode ini." description="Peserta muncul setelah KRS mahasiswa disetujui." />
        ) : (
          <>
            <div className="flex flex-col gap-2 border-b border-hairline p-4 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden />
                <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari NIM atau nama…" aria-label="Cari peserta" className="h-12 w-full rounded-md border border-slate-400 bg-white pl-9 pr-3 text-base md:h-10 md:text-sm" />
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={hanyaBelum} onChange={(e) => setHanyaBelum(e.target.checked)} className="size-4 accent-navy-900" />
                Hanya yang belum dinilai
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead className="bg-ivory-100 text-xs uppercase tracking-[0.06em] text-slate">
                  <tr className="h-11 [&>th]:px-4 [&>th]:font-semibold">
                    <th className="w-12 text-left">No</th>
                    <th className="text-left">NIM</th>
                    <th className="text-left">Nama</th>
                    <th className="text-left max-lg:hidden">Program Studi</th>
                    <th className="text-right">Nilai Angka</th>
                    <th className="text-left">Huruf</th>
                    <th className="text-left">Status</th>
                    <th className="text-left max-lg:hidden">Diperbarui</th>
                  </tr>
                </thead>
                <tbody>
                  {tampil.map((p, i) => {
                    const t = teks[p.detailKrsId] ?? '';
                    const { nilai, error } = parseNilai(t);
                    const diubah = berubah.includes(p);
                    const err = errorBaris[p.detailKrsId] ?? (t && error);
                    return (
                      <tr key={p.detailKrsId} className={`border-b border-hairline last:border-b-0 ${diubah ? 'shadow-[inset_2px_0_0_var(--color-gold)]' : ''}`}>
                        <td className="px-4 py-2 tabular-nums text-slate">{i + 1}</td>
                        <td className="px-4 py-2 font-medium tabular-nums">{p.nim}</td>
                        <td className="px-4 py-2">{p.nama}</td>
                        <td className="px-4 py-2 max-lg:hidden">{p.programStudi}</td>
                        <td className="px-4 py-2 text-right">
                          <input
                            ref={(el) => (refs.current[p.detailKrsId] = el)}
                            value={t}
                            inputMode="decimal"
                            disabled={proses}
                            aria-label={`Nilai ${p.nama}`}
                            aria-invalid={err ? true : undefined}
                            onChange={(e) => {
                              setTeks((x) => ({ ...x, [p.detailKrsId]: e.target.value }));
                              setErrorBaris((x) => ({ ...x, [p.detailKrsId]: undefined }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === 'ArrowDown') {
                                e.preventDefault();
                                pindah(i, 1);
                              } else if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                pindah(i, -1);
                              }
                            }}
                            className={`h-12 w-24 rounded-md border bg-white px-3 text-right text-base tabular-nums md:h-10 md:text-sm ${err ? 'border-danger' : 'border-slate-400'}`}
                          />
                          {err && <p className="mt-1 text-xs text-danger">{err}</p>}
                        </td>
                        <td className="px-4 py-2">
                          <GradeChip huruf={diubah ? hurufPratinjau(nilai) : p.nilai?.huruf} />
                        </td>
                        <td className="px-4 py-2">{status(p)}</td>
                        <td className="px-4 py-2 text-[13px] text-slate max-lg:hidden">{p.nilai ? tanggal(p.nilai.updatedAt) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t border-hairline px-4 py-3 text-xs text-slate">Huruf pada baris yang diubah adalah pratinjau; huruf resmi dihitung sistem setelah disimpan. Kosongkan isian tidak menghapus nilai yang sudah ada.</p>
          </>
        )}
      </Card>

      {berubah.length > 0 && (
        <div className="sticky bottom-4 z-10 mt-4 rounded-lg border border-hairline bg-white/95 p-4 shadow-md backdrop-blur-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[13px] text-slate">{berubah.length} nilai belum disimpan</span>
            <div className="flex items-center justify-end gap-2 max-sm:[&>*]:flex-1">
              <Button variant="ghost" onClick={batal} disabled={proses}>
                Batalkan
              </Button>
              <Button onClick={simpan} loading={proses} loadingLabel="Menyimpan…">
                Simpan Nilai ({berubah.length})
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}