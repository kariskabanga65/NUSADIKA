import Link from 'next/link';
import { Award } from 'lucide-react';
import Logo from '@/components/layout/Logo';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { GradeChip } from '@/components/ui/StatusBadge';
import { wajibHalaman } from '@/lib/auth/session';
import { angka2 } from '@/lib/format';
import { kodePeriode, labelPeriode } from '@/lib/periode';
import { khsMahasiswa } from '@/lib/repositories/nilaiRepository';

export const metadata = { title: 'Nilai (KHS)' };

function Stat({ label, nilai }) {
  return (
    <Card className="p-5">
      <p className="text-[13px] text-slate">{label}</p>
      <p className="mt-1 font-serif text-[32px]/10 font-semibold tabular-nums">{nilai}</p>
    </Card>
  );
}

// P-34: KHS per periode (hanya periode dengan KRS DISETUJUI) + IP/IPK.
export default async function Page({ searchParams }) {
  const user = await wajibHalaman('MAHASISWA');
  const p = user.profil;
  const { periode, ringkasan } = p ? await khsMahasiswa(p.mahasiswaId) : { periode: [], ringkasan: {} };
  const kode = (await searchParams).periode;
  const dipilih = periode.find((x) => kodePeriode(x) === kode) ?? periode[0];

  return (
    <>
      <PageHeader eyebrow="Akademik" title="Nilai (KHS)" />
      {!dipilih ? (
        <Card>
          <EmptyState icon={Award} title="Belum ada nilai." description="Nilai tampil setelah KRS disetujui dan dosen menginput nilai." />
        </Card>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Stat label="IPK" nilai={angka2(ringkasan.ipk)} />
            <Stat label="Total SKS lulus" nilai={ringkasan.sksLulus} />
            <Stat label="Mata kuliah dinilai" nilai={ringkasan.jumlahDinilai} />
          </div>

          <nav aria-label="Periode" className="mb-4 flex flex-wrap gap-2">
            {periode.map((x) => {
              const aktif = x === dipilih;
              return (
                <Link
                  key={kodePeriode(x)}
                  href={`?periode=${encodeURIComponent(kodePeriode(x))}`}
                  aria-current={aktif ? 'page' : undefined}
                  scroll={false}
                  className={`rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-200 ${aktif ? 'border-navy-900 bg-navy-900 text-white' : 'border-hairline bg-white hover:border-navy-300'}`}
                >
                  {labelPeriode(x)}
                </Link>
              );
            })}
          </nav>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-hairline p-5 sm:flex-row sm:items-start sm:justify-between md:p-6">
              <div>
                <Logo />
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate">Kartu Hasil Studi</p>
              </div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-[13px] sm:text-right">
                <dt className="text-slate">Nama</dt>
                <dd className="font-medium">{p.nama}</dd>
                <dt className="text-slate">NIM</dt>
                <dd className="font-medium tabular-nums">{p.nim}</dd>
                <dt className="text-slate">Program Studi</dt>
                <dd className="font-medium">{p.programStudi}</dd>
                <dt className="text-slate">Periode</dt>
                <dd className="font-medium">{labelPeriode(dipilih)}</dd>
              </dl>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead className="bg-ivory-100 text-xs uppercase tracking-[0.06em] text-slate">
                  <tr className="h-11 [&>th]:px-4 [&>th]:font-semibold">
                    <th className="text-left">Kode</th>
                    <th className="text-left">Mata Kuliah</th>
                    <th className="text-right">SKS</th>
                    <th className="text-right">Nilai</th>
                    <th className="text-left">Huruf</th>
                    <th className="text-right max-md:hidden">Bobot</th>
                  </tr>
                </thead>
                <tbody>
                  {dipilih.nilai.map((n) => (
                    <tr key={n.id} className="h-12 border-b border-hairline">
                      <td className="px-4 font-medium">{n.kode}</td>
                      <td className="px-4">{n.nama}</td>
                      <td className="px-4 text-right tabular-nums">{n.sks}</td>
                      <td className="px-4 text-right tabular-nums">{angka2(n.angka)}</td>
                      <td className="px-4">
                        <GradeChip huruf={n.huruf} />
                      </td>
                      <td className="px-4 text-right tabular-nums max-md:hidden">{angka2(n.bobot)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="h-12 bg-ivory-50 font-semibold">
                    <td className="px-4" colSpan={2}>
                      Indeks Prestasi (IP) periode
                    </td>
                    <td className="px-4 text-right tabular-nums">{dipilih.sks}</td>
                    <td className="px-4 text-right tabular-nums" colSpan={2}>
                      {angka2(dipilih.ip)}
                    </td>
                    <td className="max-md:hidden" />
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="px-5 py-3 text-xs text-slate md:px-6">IP dihitung dari mata kuliah yang sudah dinilai: Σ(bobot × SKS) / Σ SKS.</p>
          </Card>
        </>
      )}
    </>
  );
}
