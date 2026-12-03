import { notFound } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
import ResetFilter from '@/components/features/laporan/ResetFilter';
import TabelMataKuliah from '@/components/features/laporan/TabelMataKuliah';
import TabLaporan from '@/components/features/laporan/TabLaporan';
import UrlFilter from '@/components/features/nilai/UrlFilter';
import PageHeader from '@/components/layout/PageHeader';
import BarStatus from '@/components/ui/BarStatus';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import StatCard from '@/components/ui/StatCard';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { ambil } from '@/lib/api/params';
import { wajibHalaman } from '@/lib/auth/session';
import { PROGRAM_STUDI, periodeAktif } from '@/lib/config';
import { angka2 } from '@/lib/format';
import { JENIS_LAPORAN, filterLaporan } from '@/lib/laporan';
import { bacaPeriode, denganPeriodeAktif, kodePeriode, labelPeriode } from '@/lib/periode';
import { opsiPeriode } from '@/lib/repositories/krsRepository';
import { jalankanLaporan } from '@/lib/repositories/laporanRepository';
import { opsiAngkatan } from '@/lib/repositories/mahasiswaRepository';
import { daftarMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { LABEL_STATUS_MAHASISWA, STATUS_MAHASISWA } from '@/lib/validation/master';
import { URUTAN_HURUF } from '@/lib/validation/nilai';

export async function generateMetadata({ params }) {
  const { jenis } = await params;
  const j = JENIS_LAPORAN.find((x) => x.jenis === jenis);
  return { title: j ? `Laporan ${j.label}` : 'Laporan' };
}

const FILTER = { mahasiswa: ['programStudi', 'angkatan', 'status'], 'mata-kuliah': ['periode', 'semesterMk'], krs: ['periode', 'programStudi'], nilai: ['periode', 'mataKuliahId'] };
const opsiProdi = PROGRAM_STUDI.map((p) => ({ value: p, label: p }));
const LABEL_KRS = { DRAFT: 'Draft', DIAJUKAN: 'Diajukan', DISETUJUI: 'Disetujui', DITOLAK: 'Ditolak' };
const WARNA_HURUF = { A: 'bg-navy-900', 'B+': 'bg-navy-700', B: 'bg-navy-300', 'C+': 'bg-gold', C: 'bg-gold-700', D: 'bg-warning', E: 'bg-danger' };

function Kosong() {
  return (
    <Card>
      <EmptyState icon={BarChart3} title="Tidak ada data untuk filter ini." action={<ResetFilter nama={['programStudi', 'angkatan', 'status', 'semesterMk', 'mataKuliahId']} label="Reset filter" variant="secondary" />} />
    </Card>
  );
}

// P-19 Laporan Akademik (FR-049–FR-054). Filter disimpan di URL dan dikirim sebagai parameter query.
export default async function Page({ params, searchParams }) {
  await wajibHalaman('ADMIN');
  const { jenis } = await params;
  if (!FILTER[jenis]) notFound();
  const sp = await searchParams;
  const aktif = periodeAktif();
  const periode = bacaPeriode(ambil(sp, 'periode'), aktif);
  let filter;
  try {
    filter = filterLaporan(jenis, (n) => ambil(sp, n), periode);
  } catch {
    filter = filterLaporan(jenis, () => '', periode); // filter tidak valid → tanpa filter
  }
  const [data, periodeList, angkatanList, mkList] = await Promise.all([
    jalankanLaporan(jenis, filter),
    opsiPeriode(),
    jenis === 'mahasiswa' ? opsiAngkatan() : [],
    jenis === 'nilai' ? daftarMataKuliah({ sort: 'kode', limit: 500, offset: 0 }).then((r) => r.data) : [],
  ]);
  const opsiPer = denganPeriodeAktif(periodeList, aktif).map((p) => ({ value: kodePeriode(p), label: labelPeriode(p) }));

  return (
    <>
      <PageHeader eyebrow="Laporan" title="Laporan Akademik" />
      <TabLaporan aktif={jenis} />
      <Card className="mb-4 flex flex-col gap-2 p-4 sm:flex-row sm:flex-wrap sm:items-center">
        {FILTER[jenis].includes('periode') && <UrlFilter nama="periode" label="Periode" wajib value={kodePeriode(periode)} options={opsiPer} />}
        {FILTER[jenis].includes('programStudi') && <UrlFilter nama="programStudi" label="Program Studi" options={opsiProdi} />}
        {FILTER[jenis].includes('angkatan') && <UrlFilter nama="angkatan" label="Angkatan" options={angkatanList.map((a) => ({ value: String(a), label: String(a) }))} />}
        {FILTER[jenis].includes('status') && <UrlFilter nama="status" label="Status" options={STATUS_MAHASISWA.map((s) => ({ value: s, label: LABEL_STATUS_MAHASISWA[s] }))} />}
        {FILTER[jenis].includes('semesterMk') && <UrlFilter nama="semesterMk" label="Semester MK" options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({ value: String(s), label: String(s) }))} />}
        {FILTER[jenis].includes('mataKuliahId') && <UrlFilter nama="mataKuliahId" label="Mata Kuliah" options={mkList.map((m) => ({ value: String(m.id), label: `${m.kode} ${m.nama}` }))} />}
        <ResetFilter nama={FILTER[jenis].filter((f) => f !== 'periode')} />
      </Card>

      {jenis === 'mahasiswa' && <LaporanMahasiswa d={data} />}
      {jenis === 'mata-kuliah' && <LaporanMataKuliah d={data} periode={periode} />}
      {jenis === 'krs' && <LaporanKrs d={data} />}
      {jenis === 'nilai' && <LaporanNilai d={data} />}
    </>
  );
}

function LaporanMahasiswa({ d }) {
  if (d.total === 0) return <Kosong />;
  const angkatan = d.perAngkatan.map((a) => a.angkatan);
  const sel = (prodi, ang) => d.silang.find((s) => s.programStudi === prodi && s.angkatan === ang)?.jumlah ?? 0;
  return (
    <>
      <div className="anim-stagger mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard kecil label="Total Mahasiswa" nilai={d.total} />
        {STATUS_MAHASISWA.map((s) => (
          <StatCard key={s} kecil label={LABEL_STATUS_MAHASISWA[s]} nilai={d.perStatus[s]} />
        ))}
      </div>
      <Card reveal className="overflow-hidden">
        <h2 className="border-b border-hairline px-5 py-4 font-semibold">Program Studi × Angkatan</h2>
        <Table>
          <Thead>
            <Th className="sticky left-0 bg-ivory-100">Program Studi</Th>
            {angkatan.map((a) => (
              <Th key={a} align="right">
                {a}
              </Th>
            ))}
            <Th align="right">Total</Th>
          </Thead>
          <tbody>
            {d.perProgramStudi.map((p) => (
              <Tr key={p.programStudi}>
                <Td className="sticky left-0 bg-white font-medium">{p.programStudi}</Td>
                {angkatan.map((a) => (
                  <Td key={a} align="right" className={sel(p.programStudi, a) ? '' : 'text-slate'}>
                    {sel(p.programStudi, a)}
                  </Td>
                ))}
                <Td align="right" className="font-semibold">
                  {p.jumlah}
                </Td>
              </Tr>
            ))}
            <Tr>
              <Td className="sticky left-0 bg-ivory-50 font-semibold">Total</Td>
              {d.perAngkatan.map((a) => (
                <Td key={a.angkatan} align="right" className="bg-ivory-50 font-semibold">
                  {a.jumlah}
                </Td>
              ))}
              <Td align="right" className="bg-ivory-50 font-semibold">
                {d.total}
              </Td>
            </Tr>
          </tbody>
        </Table>
      </Card>
    </>
  );
}

function LaporanMataKuliah({ d, periode }) {
  if (d.length === 0) return <Kosong />;
  const total = d.reduce((s, r) => s + r.jumlahPeserta, 0);
  return (
    <>
      <div className="anim-stagger mb-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatCard kecil label="Mata Kuliah" nilai={d.length} />
        <StatCard kecil label="Total Peserta" nilai={total} keterangan="Dari KRS disetujui" />
        <StatCard kecil label="Tanpa Peserta" nilai={d.filter((r) => r.jumlahPeserta === 0).length} />
      </div>
      <Card reveal className="overflow-hidden">
        <p className="border-b border-hairline px-5 py-3 text-[13px] text-slate">Klik kode atau nama mata kuliah untuk melihat daftar peserta.</p>
        <TabelMataKuliah data={d} periode={periode} labelPeriode={labelPeriode(periode)} />
      </Card>
    </>
  );
}

function LaporanKrs({ d }) {
  if (d.total === 0) return <Kosong />;
  return (
    <>
      <div className="anim-stagger mb-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatCard kecil label="Total KRS" nilai={d.total} />
        <StatCard kecil label="Rata-rata SKS per KRS" nilai={angka2(d.rataRataSks)} keterangan="KRS yang berisi mata kuliah" />
        <StatCard kecil label="Rata-rata SKS Disetujui" nilai={angka2(d.rataRataSksDisetujui)} />
      </div>
      <Card reveal className="mb-4 p-5">
        <h2 className="mb-4 font-semibold">KRS per Status</h2>
        <BarStatus perStatus={d.perStatus} />
      </Card>
      <Card reveal className="overflow-hidden">
        <h2 className="border-b border-hairline px-5 py-4 font-semibold">KRS per Program Studi</h2>
        <Table>
          <Thead>
            <Th className="sticky left-0 bg-ivory-100">Program Studi</Th>
            {Object.keys(LABEL_KRS).map((s) => (
              <Th key={s} align="right">
                {LABEL_KRS[s]}
              </Th>
            ))}
            <Th align="right">Total</Th>
            <Th align="right">Rata-rata SKS</Th>
          </Thead>
          <tbody>
            {d.perProgramStudi.map((p) => (
              <Tr key={p.programStudi}>
                <Td className="sticky left-0 bg-white font-medium">{p.programStudi}</Td>
                {Object.keys(LABEL_KRS).map((s) => (
                  <Td key={s} align="right" className={p.perStatus[s] ? '' : 'text-slate'}>
                    {p.perStatus[s]}
                  </Td>
                ))}
                <Td align="right" className="font-semibold">
                  {p.total}
                </Td>
                <Td align="right">{angka2(p.rataRataSks)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}

function LaporanNilai({ d }) {
  if (d.length === 0 || d.every((r) => r.peserta === 0)) return <Kosong />;
  const peserta = d.reduce((s, r) => s + r.peserta, 0);
  const dinilai = d.reduce((s, r) => s + r.dinilai, 0);
  return (
    <>
      <div className="anim-stagger mb-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatCard kecil label="Total Peserta" nilai={peserta} />
        <StatCard kecil label="Sudah Dinilai" nilai={dinilai} />
        <StatCard kecil label="Belum Dinilai" nilai={peserta - dinilai} />
      </div>
      <Card reveal className="overflow-hidden">
        <Table>
          <Thead>
            <Th className="sticky left-0 bg-ivory-100">Mata Kuliah</Th>
            <Th align="right">Peserta</Th>
            <Th align="right">Dinilai</Th>
            <Th align="right">Rata-rata</Th>
            <Th align="right">Min</Th>
            <Th align="right">Max</Th>
            <Th className="min-w-56">Distribusi Huruf</Th>
          </Thead>
          <tbody>
            {d.map((r) => (
              <Tr key={r.id}>
                <Td className="sticky left-0 bg-white">
                  <span className="font-medium">{r.kode}</span> <span className="text-slate max-lg:hidden">{r.nama}</span>
                </Td>
                <Td align="right">{r.peserta}</Td>
                <Td align="right">{r.dinilai}</Td>
                <Td align="right">{angka2(r.rataRata)}</Td>
                <Td align="right">{angka2(r.terendah)}</Td>
                <Td align="right">{angka2(r.tertinggi)}</Td>
                <Td>
                  {r.dinilai === 0 ? (
                    <span className="text-[13px] italic text-slate">Belum ada nilai</span>
                  ) : (
                    <div>
                      <div className="anim-bar flex h-2.5 overflow-hidden rounded-full bg-ivory-200" role="img" aria-label={URUTAN_HURUF.map((h) => `${h}: ${r.distribusi[h]}`).join(', ')}>
                        {URUTAN_HURUF.map((h) => (r.distribusi[h] ? <span key={h} className={WARNA_HURUF[h]} style={{ width: `${(r.distribusi[h] / r.dinilai) * 100}%` }} /> : null))}
                      </div>
                      <p className="mt-1 text-xs tabular-nums text-slate">
                        {URUTAN_HURUF.filter((h) => r.distribusi[h]).map((h) => `${h} ${r.distribusi[h]}`).join(' · ')}
                      </p>
                    </div>
                  )}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
