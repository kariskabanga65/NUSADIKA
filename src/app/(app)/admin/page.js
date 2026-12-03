import Link from 'next/link';
import { ArrowRight, BarChart3, BookOpen, CheckCircle2, ClipboardList, GraduationCap, Plus, Presentation } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import BarStatus from '@/components/ui/BarStatus';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import StatCard from '@/components/ui/StatCard';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { tanggal } from '@/lib/format';
import { kodePeriode, labelPeriode } from '@/lib/periode';
import { dashboardAdmin } from '@/lib/repositories/dashboardRepository';

export const metadata = { title: 'Dashboard' };

// P-10 (FR-009): statistik periode aktif dari agregasi SQL dan antrean KRS menunggu.
export default async function Page() {
  const user = await wajibHalaman('ADMIN');
  const periode = periodeAktif();
  const d = await dashboardAdmin(periode);
  const hrefMenunggu = `/admin/krs?status=DIAJUKAN&periode=${encodeURIComponent(kodePeriode(periode))}`;

  return (
    <>
      <PageHeader eyebrow="Dashboard" title={`Selamat datang, ${user.nama}`} description={`Ringkasan akademik periode ${labelPeriode(periode)}`} />

      <div className="anim-stagger grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard icon={GraduationCap} label="Mahasiswa Aktif" nilai={d.totalMahasiswaAktif} href="/admin/mahasiswa?status=AKTIF" />
        <StatCard icon={Presentation} label="Dosen" nilai={d.totalDosen} href="/admin/dosen" />
        <StatCard icon={BookOpen} label="Mata Kuliah" nilai={d.totalMataKuliah} href="/admin/mata-kuliah" />
        <StatCard icon={ClipboardList} label="KRS Menunggu Persetujuan" nilai={d.krsPerStatus.DIAJUKAN} href={hrefMenunggu} accent>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold">
            Tinjau sekarang <ArrowRight size={14} aria-hidden />
          </p>
        </StatCard>
      </div>

      <div className="mt-4 grid gap-4 md:mt-6 lg:grid-cols-3">
        <Card reveal className="p-5 lg:col-span-2 lg:p-6">
          <h2 className="font-semibold">Status KRS Periode Aktif</h2>
          <p className="mb-4 text-[13px] text-slate">{labelPeriode(periode)}</p>
          <BarStatus perStatus={d.krsPerStatus} />
        </Card>
        <Card reveal={120} className="p-5 lg:p-6">
          <h2 className="mb-3 font-semibold">Akses Cepat</h2>
          <ul className="grid gap-1 max-lg:grid-cols-1 sm:max-lg:grid-cols-3">
            {[
              { href: '/admin/mahasiswa?tambah=1', icon: Plus, label: 'Tambah Mahasiswa' },
              { href: '/admin/mata-kuliah?tambah=1', icon: Plus, label: 'Tambah Mata Kuliah' },
              { href: '/admin/laporan/mahasiswa', icon: BarChart3, label: 'Laporan Akademik' },
            ].map((a) => (
              <li key={a.href}>
                <Link href={a.href} className="flex h-11 items-center gap-2 rounded-md px-3 text-sm font-medium hover:bg-ivory-100">
                  <a.icon size={16} aria-hidden /> {a.label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card reveal className="mt-4 overflow-hidden md:mt-6">
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
          <h2 className="font-semibold">KRS Menunggu Persetujuan</h2>
          <Button variant="ghost" size="sm" href={hrefMenunggu}>
            Lihat semua <ArrowRight size={14} aria-hidden />
          </Button>
        </div>
        {d.krsMenunggu.length === 0 ? (
          <EmptyState icon={CheckCircle2} title="Tidak ada KRS yang menunggu persetujuan." />
        ) : (
          <>
            <div className="max-md:hidden">
              <Table>
                <Thead>
                  <Th>NIM</Th>
                  <Th>Nama</Th>
                  <Th>Program Studi</Th>
                  <Th align="right">SKS</Th>
                  <Th>Diajukan</Th>
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {d.krsMenunggu.map((k) => (
                    <Tr key={k.id}>
                      <Td className="font-medium tabular-nums">{k.nim}</Td>
                      <Td>{k.nama}</Td>
                      <Td className="text-slate">{k.programStudi}</Td>
                      <Td align="right">{k.totalSks}</Td>
                      <Td className="text-slate">{tanggal(k.tanggalPengajuan)}</Td>
                      <Td align="right">
                        <Button size="sm" variant="secondary" href={`/admin/krs/${k.id}`}>
                          Tinjau
                        </Button>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className="divide-y divide-hairline md:hidden">
              {d.krsMenunggu.map((k) => (
                <li key={k.id}>
                  <Link href={`/admin/krs/${k.id}`} className="flex items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{k.nama}</p>
                      <p className="text-[13px] tabular-nums text-slate">
                        {k.nim} · {k.totalSks} SKS · {tanggal(k.tanggalPengajuan)}
                      </p>
                    </div>
                    <ArrowRight size={16} className="text-slate" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </>
  );
}
