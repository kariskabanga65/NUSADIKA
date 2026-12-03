import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { labelSemesterAkademik } from '@/lib/format';
import { mataKuliahDiampu } from '@/lib/repositories/mataKuliahRepository';

export const metadata = { title: 'Mata Kuliah Saya' };

// P-21: hanya MK dengan dosen pengampu = dosen sesi (FR-030). Peserta dihitung dari KRS DISETUJUI periode aktif.
export default async function Page() {
  const user = await wajibHalaman('DOSEN');
  const periode = periodeAktif();
  const data = user.profil ? await mataKuliahDiampu(user.profil.dosenId, periode) : [];
  const labelPeriode = `${periode.tahunAkademik} ${labelSemesterAkademik(periode.semester)}`;

  return (
    <>
      <PageHeader eyebrow="Pengajaran" title="Mata Kuliah Saya" description={`Peserta dihitung dari KRS yang disetujui pada periode ${labelPeriode}.`} />
      <Card className="overflow-hidden">
        {data.length === 0 ? (
          <EmptyState icon={BookOpen} title="Belum ada mata kuliah yang Anda ampu" description="Hubungi bagian akademik bila ada mata kuliah yang belum tercatat." />
        ) : (
          <>
            <div className="max-md:hidden">
              <Table>
                <Thead>
                  <Th>Kode</Th>
                  <Th>Nama</Th>
                  <Th align="right">SKS</Th>
                  <Th>Semester</Th>
                  <Th align="right">Peserta</Th>
                  <Th align="right">Sudah Dinilai</Th>
                  <Th align="right">Aksi</Th>
                </Thead>
                <tbody>
                  {data.map((mk) => (
                    <Tr key={mk.id}>
                      <Td className="font-medium">{mk.kode}</Td>
                      <Td>{mk.nama}</Td>
                      <Td align="right">{mk.sks}</Td>
                      <Td>{mk.semester}</Td>
                      <Td align="right">{mk.jumlahPeserta}</Td>
                      <Td align="right">
                        {mk.sudahDinilai} / {mk.jumlahPeserta}
                      </Td>
                      <Td align="right">
                        <Link href={`/dosen/mata-kuliah/${mk.id}`} className="text-[13px] font-semibold underline">
                          Peserta &amp; Nilai
                        </Link>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className="divide-y divide-hairline md:hidden">
              {data.map((mk) => (
                <li key={mk.id} className="p-4">
                  <p className="flex justify-between gap-2 font-semibold">
                    <span>{mk.kode}</span>
                    <span className="text-[13px] font-normal text-slate">{mk.sks} SKS</span>
                  </p>
                  <p className="mt-1">{mk.nama}</p>
                  <p className="text-[13px] text-slate">
                    Smt {mk.semester} · {mk.jumlahPeserta} peserta · {mk.sudahDinilai} dinilai
                  </p>
                  <Link href={`/dosen/mata-kuliah/${mk.id}`} className="mt-2 inline-block text-[13px] font-semibold underline">
                    Peserta &amp; Nilai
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
