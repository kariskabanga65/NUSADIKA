import Link from 'next/link';
import { BarChart3 } from 'lucide-react';
import UrlFilter from '@/components/features/nilai/UrlFilter';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { angka2 } from '@/lib/format';
import { bacaPeriode, denganPeriodeAktif, kodePeriode, labelPeriode } from '@/lib/periode';
import { opsiPeriode } from '@/lib/repositories/krsRepository';
import { rekapNilai } from '@/lib/repositories/nilaiRepository';
import { URUTAN_HURUF } from '@/lib/validation/nilai';

export const metadata = { title: 'Rekap Nilai' };

function Angka({ label, nilai }) {
  return (
    <div>
      <dt className="text-xs text-slate">{label}</dt>
      <dd className="font-serif text-xl font-semibold tabular-nums">{nilai}</dd>
    </div>
  );
}

// P-23: rekap per MK yang diampu (FR-047, FR-053).
export default async function Page({ searchParams }) {
  const user = await wajibHalaman('DOSEN');
  const sp = await searchParams;
  const aktif = periodeAktif();
  const periode = bacaPeriode(sp.periode, aktif);
  const mkId = Number(sp.mataKuliah) || null;
  const dosenId = user.profil?.dosenId ?? -1;
  const [semua, periodeList] = await Promise.all([rekapNilai({ dosenId, ...periode }), opsiPeriode()]);
  const data = mkId ? semua.filter((r) => r.id === mkId) : semua;
  const opsi = denganPeriodeAktif(periodeList, aktif);

  return (
    <>
      <PageHeader eyebrow="Pengajaran" title="Rekap Nilai" />
      <Card className="mb-4 flex flex-col gap-2 p-4 sm:flex-row">
        <UrlFilter nama="periode" label="Periode" wajib value={kodePeriode(periode)} options={opsi.map((p) => ({ value: kodePeriode(p), label: labelPeriode(p) }))} />
        <UrlFilter nama="mataKuliah" label="Mata Kuliah" value={mkId ? String(mkId) : ''} options={semua.map((r) => ({ value: String(r.id), label: r.kode }))} />
      </Card>
      {data.every((r) => r.dinilai === 0) ? (
        <Card>
          <EmptyState icon={BarChart3} title="Belum ada nilai untuk ditampilkan." description={`Periode ${labelPeriode(periode)}.`} />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((r, i) => {
            const maks = Math.max(1, ...Object.values(r.distribusi));
            return (
              <Card key={r.id} reveal={(i % 2) * 120} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.06em] text-gold-700">{r.kode}</p>
                    <h2 className="font-semibold">{r.nama}</h2>
                  </div>
                  <Link href={`/dosen/mata-kuliah/${r.id}?periode=${encodeURIComponent(kodePeriode(periode))}`} className="shrink-0 text-[13px] font-semibold underline">
                    Kelola Nilai
                  </Link>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                  <Angka label="Peserta" nilai={r.peserta} />
                  <Angka label="Dinilai" nilai={r.dinilai} />
                  <Angka label="Rata-rata" nilai={angka2(r.rataRata)} />
                  <Angka label="Terendah" nilai={angka2(r.terendah)} />
                  <Angka label="Tertinggi" nilai={angka2(r.tertinggi)} />
                </dl>
                <ul className="mt-5 space-y-1.5" aria-label={`Distribusi huruf ${r.kode}`}>
                  {URUTAN_HURUF.map((h) => (
                    <li key={h} className="flex items-center gap-3 text-[13px]">
                      <span className="w-6 font-semibold">{h}</span>
                      <span className="h-2 flex-1 rounded-full bg-ivory-200">
                        <span className="anim-bar block h-2 rounded-full bg-navy-900" style={{ width: `${(r.distribusi[h] / maks) * 100}%` }} />
                      </span>
                      <span className="w-6 text-right tabular-nums text-slate">{r.distribusi[h]}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
