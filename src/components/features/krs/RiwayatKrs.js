import Link from 'next/link';
import { ChevronDown, History } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { StatusKrs } from '@/components/ui/StatusBadge';
import { labelSemesterAkademik, tanggal } from '@/lib/format';

// P-33: timeline vertikal, periode terbaru di atas; titik emas untuk periode aktif.
export default function RiwayatKrs({ daftar, periodeAktif, bolehIsi }) {
  const aktif = (k) => k.tahunAkademik === periodeAktif.tahunAkademik && k.semester === periodeAktif.semester;

  return (
    <>
      <PageHeader eyebrow="Akademik" title="Riwayat KRS" />
      {daftar.length === 0 ? (
        <Card>
          <EmptyState icon={History} title="Belum ada riwayat KRS." action={bolehIsi && <Button href="/mahasiswa/krs">Isi KRS</Button>} />
        </Card>
      ) : (
        <ol className="relative space-y-4 border-l border-hairline pl-6">
          {daftar.map((k) => (
            <li key={k.id} className="relative">
              <span className={`absolute -left-[31px] top-6 size-2.5 rounded-full ring-4 ring-ivory ${aktif(k) ? 'bg-gold' : 'bg-navy-300'}`} aria-hidden />
              <Card className="overflow-hidden">
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 p-4 hover:bg-ivory-50 [&::-webkit-details-marker]:hidden">
                    <span className="font-semibold">
                      {k.tahunAkademik} {labelSemesterAkademik(k.semester)}
                    </span>
                    <StatusKrs status={k.status} />
                    <span className="text-[13px] tabular-nums text-slate">
                      {k.detail.length} MK · {k.totalSks} SKS
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 text-[13px] font-medium">
                      Lihat rincian <ChevronDown size={14} className="transition-transform group-open:rotate-180" aria-hidden />
                    </span>
                  </summary>
                  <div className="space-y-3 border-t border-hairline p-4">
                    <p className="text-[13px] text-slate">Diajukan: {tanggal(k.tanggalPengajuan)}</p>
                    {k.status === 'DITOLAK' && k.catatan && <Alert variant="danger">Catatan: {k.catatan}</Alert>}
                    {aktif(k) && (k.status === 'DRAFT' || k.status === 'DITOLAK') && (
                      <Link href="/mahasiswa/krs" className="inline-block text-[13px] font-semibold underline">
                        Buka pengisian KRS
                      </Link>
                    )}
                    {k.detail.length === 0 ? (
                      <p className="text-slate">Belum ada mata kuliah dipilih.</p>
                    ) : (
                      <ul className="divide-y divide-hairline rounded-lg border border-hairline">
                        {k.detail.map((d) => (
                          <li key={d.id} className="flex items-start justify-between gap-3 px-4 py-3">
                            <span className="min-w-0">
                              <span className="font-medium">{d.mataKuliah.kode}</span> {d.mataKuliah.nama}
                              <span className="block text-[13px] text-slate">{d.mataKuliah.dosen.nama}</span>
                            </span>
                            <span className="shrink-0 text-[13px] tabular-nums text-slate">{d.sks} SKS</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </details>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
