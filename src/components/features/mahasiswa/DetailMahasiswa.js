'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Award, ChevronLeft, ClipboardList, Pencil } from 'lucide-react';
import { inisial } from '@/components/layout/inisial';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { GradeChip, StatusAkun, StatusKrs, StatusMahasiswa } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { angka2, labelSemesterAkademik, tanggal } from '@/lib/format';
import FormMahasiswa from './FormMahasiswa';

function Info({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-slate">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  );
}

// P-12: profil + tab Riwayat KRS / Nilai (tab disimpan di ?tab=).
export default function DetailMahasiswa({ mahasiswa: m, krs, nilai, tab }) {
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const periode = (r) => `${r.tahunAkademik} ${labelSemesterAkademik(r.semester)}`;

  const tabKelas = (aktif) =>
    `-mb-px border-b-2 px-4 py-3 text-sm font-medium ${aktif ? 'border-navy-900 text-navy-900' : 'border-transparent text-slate hover:text-navy-900'}`;

  return (
    <>
      <nav aria-label="Kembali" className="mb-4">
        <Link href="/admin/mahasiswa" className="inline-flex items-center gap-1 text-[13px] text-slate hover:text-navy-900">
          <ChevronLeft size={14} aria-hidden /> Mahasiswa
        </Link>
      </nav>

      <Card className="mb-6 p-5 md:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-navy-900 font-serif text-xl font-semibold text-ivory" aria-hidden>
            {inisial(m.nama)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl font-semibold">{m.nama}</h1>
              <StatusMahasiswa status={m.status} />
            </div>
            <p className="mt-1 tabular-nums text-slate">{m.nim}</p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Info label="Program Studi">{m.programStudi}</Info>
              <Info label="Angkatan">{m.angkatan}</Info>
              <Info label="Email">{m.email}</Info>
              <Info label="Status Akun">
                <StatusAkun aktif={m.akunAktif} />
              </Info>
              <Info label="SKS Lulus">{m.ringkasan.sksLulus}</Info>
              <Info label="IPK">{m.ringkasan.ipk === null ? 'Belum ada nilai' : angka2(m.ringkasan.ipk)}</Info>
            </dl>
          </div>
          <Button variant="secondary" onClick={() => setEdit(true)}>
            <Pencil size={16} aria-hidden /> Edit
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div role="tablist" className="flex overflow-x-auto border-b border-hairline px-2">
          <Link role="tab" aria-selected={tab === 'krs'} href="?tab=krs" replace scroll={false} className={tabKelas(tab === 'krs')}>
            Riwayat KRS
          </Link>
          <Link role="tab" aria-selected={tab === 'nilai'} href="?tab=nilai" replace scroll={false} className={tabKelas(tab === 'nilai')}>
            Nilai
          </Link>
        </div>

        {tab === 'krs' &&
          (krs.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Mahasiswa belum pernah mengisi KRS." />
          ) : (
            <Table>
              <Thead>
                <Th>Periode</Th>
                <Th>Status</Th>
                <Th align="right">Jumlah MK</Th>
                <Th align="right">Total SKS</Th>
                <Th>Tanggal Pengajuan</Th>
              </Thead>
              <tbody>
                {krs.map((k) => (
                  <Tr key={k.id}>
                    <Td className="font-medium">{periode(k)}</Td>
                    <Td>
                      <StatusKrs status={k.status} />
                    </Td>
                    <Td align="right">{k.jumlahMk}</Td>
                    <Td align="right">{k.totalSks}</Td>
                    <Td>{tanggal(k.tanggalPengajuan)}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          ))}

        {tab === 'nilai' &&
          (nilai.length === 0 ? (
            <EmptyState icon={Award} title="Belum ada nilai." />
          ) : (
            <Table>
              <Thead>
                <Th>Periode</Th>
                <Th>Kode</Th>
                <Th>Mata Kuliah</Th>
                <Th align="right">SKS</Th>
                <Th align="right">Nilai</Th>
                <Th>Huruf</Th>
              </Thead>
              <tbody>
                {nilai.map((n) => (
                  <Tr key={n.id}>
                    <Td>{periode(n)}</Td>
                    <Td className="font-medium">{n.kode}</Td>
                    <Td>{n.nama}</Td>
                    <Td align="right">{n.sks}</Td>
                    <Td align="right">{angka2(n.angka)}</Td>
                    <Td>
                      <GradeChip huruf={n.huruf} />
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          ))}
      </Card>

      <FormMahasiswa
        open={edit}
        mahasiswa={m}
        onClose={() => setEdit(false)}
        onSaved={() => {
          setEdit(false);
          router.refresh();
        }}
      />
    </>
  );
}
