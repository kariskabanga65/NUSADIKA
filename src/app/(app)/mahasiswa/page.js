import { Award, ArrowRight } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { inisial } from '@/components/layout/inisial';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import SksMeter from '@/components/ui/SksMeter';
import { GradeChip, StatusKrs, StatusMahasiswa } from '@/components/ui/StatusBadge';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { angka2 } from '@/lib/format';
import { labelPeriode } from '@/lib/periode';
import { dashboardMahasiswa } from '@/lib/repositories/dashboardRepository';
import { LABEL_STATUS_MAHASISWA } from '@/lib/validation/master';

export const metadata = { title: 'Dashboard' };

// Kartu KRS berubah sesuai status (design.md §11).
function KartuKrs({ krs, statusMahasiswa, periode }) {
  let teks;
  let cta = null;
  if (statusMahasiswa !== 'AKTIF') {
    teks = `Status Anda ${LABEL_STATUS_MAHASISWA[statusMahasiswa] ?? statusMahasiswa}; pengisian KRS tidak tersedia.`;
  } else if (!krs) {
    teks = 'Anda belum mengisi KRS periode ini.';
    cta = <Button href="/mahasiswa/krs">Isi KRS</Button>;
  } else if (krs.status === 'DRAFT') {
    teks = 'KRS belum diajukan.';
    cta = <Button href="/mahasiswa/krs">Lanjutkan KRS</Button>;
  } else if (krs.status === 'DIAJUKAN') {
    teks = 'Menunggu persetujuan bagian akademik.';
    cta = <Button variant="secondary" href="/mahasiswa/krs">Lihat KRS</Button>;
  } else if (krs.status === 'DISETUJUI') {
    teks = `${krs.jumlahMk} mata kuliah · ${krs.totalSks} SKS`;
    cta = <Button variant="secondary" href="/mahasiswa/krs">Lihat KRS</Button>;
  } else {
    teks = krs.catatan ? `“${krs.catatan}”` : 'KRS Anda ditolak.';
    cta = <Button href="/mahasiswa/krs">Revisi KRS</Button>;
  }
  return (
    <Card className="relative flex flex-col p-5 lg:p-6">
      <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-lg bg-gold" aria-hidden />
      <p className="text-[13px] text-slate">KRS {periode}</p>
      <div className="mt-2 min-h-6">{statusMahasiswa === 'AKTIF' ? krs && <StatusKrs status={krs.status} /> : <StatusMahasiswa status={statusMahasiswa} />}</div>
      <p className="mt-2 line-clamp-2 flex-1 text-sm">{teks}</p>
      {cta && <div className="mt-4">{cta}</div>}
    </Card>
  );
}

// P-30 (FR-011): identitas, status KRS periode aktif, SKS, IPK, dan nilai terbaru — semua milik sesi.
export default async function Page() {
  const user = await wajibHalaman('MAHASISWA');
  const periode = periodeAktif();
  const p = user.profil;
  if (!p) {
    return (
      <>
        <PageHeader eyebrow="Dashboard" title={`Halo, ${user.nama}`} />
        <Card>
          <EmptyState icon={Award} title="Profil mahasiswa tidak ditemukan." description="Hubungi bagian akademik." />
        </Card>
      </>
    );
  }
  const d = await dashboardMahasiswa(p.mahasiswaId, periode);
  const sks = d.krs?.totalSks ?? 0;

  return (
    <>
      <PageHeader eyebrow="Dashboard" title={`Halo, ${p.nama}`} />

      <Card className="flex items-center gap-4 p-5 lg:p-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-navy-900 font-semibold text-ivory" aria-hidden>
          {inisial(p.nama)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg font-semibold">{p.nama}</p>
          <p className="text-[13px] tabular-nums text-slate">
            {p.nim} · {p.programStudi} · Angkatan {p.angkatan}
          </p>
        </div>
        <StatusMahasiswa status={p.status} />
      </Card>

      <div className="anim-stagger mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <KartuKrs krs={d.krs} statusMahasiswa={p.status} periode={labelPeriode(periode)} />
        <Card className="p-5 lg:p-6">
          <p className="text-[13px] text-slate">SKS Diambil</p>
          <p className="mb-3 mt-2 font-serif text-[32px]/10 font-semibold tabular-nums">{sks}</p>
          <SksMeter nilai={sks} maks={d.maksSks} />
        </Card>
        <Card className="p-5 md:col-span-2 lg:col-span-1 lg:p-6">
          <p className="text-[13px] text-slate">IPK</p>
          {d.ipk === null ? (
            <p className="mt-2 text-sm text-slate">Belum ada nilai</p>
          ) : (
            <>
              <p className="mt-2 font-serif text-[32px]/10 font-semibold tabular-nums">{angka2(d.ipk)}</p>
              <p className="mt-1 text-xs text-slate">IP periode ini {d.ipPeriodeIni === null ? '—' : angka2(d.ipPeriodeIni)}</p>
            </>
          )}
        </Card>
      </div>

      <Card reveal className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
          <h2 className="font-semibold">Nilai Terbaru</h2>
          <Button variant="ghost" size="sm" href="/mahasiswa/nilai">
            Lihat KHS <ArrowRight size={14} aria-hidden />
          </Button>
        </div>
        {d.nilaiTerbaru.length === 0 ? (
          <EmptyState icon={Award} title="Belum ada nilai" description="Nilai akan tampil setelah dosen menginput." />
        ) : (
          <ul className="divide-y divide-hairline">
            {d.nilaiTerbaru.map((n) => (
              <li key={n.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                <span className="w-16 shrink-0 font-medium">{n.kode}</span>
                <span className="min-w-0 flex-1 truncate">{n.nama}</span>
                <span className="shrink-0 text-slate max-sm:hidden">{n.sks} SKS</span>
                <span className="w-14 shrink-0 text-right tabular-nums">{n.angka === null ? '—' : angka2(n.angka)}</span>
                <span className="w-24 shrink-0 text-right">
                  <GradeChip huruf={n.huruf} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
