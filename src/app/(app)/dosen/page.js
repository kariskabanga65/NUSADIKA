import { BookOpen, CheckCircle2, ClipboardCheck, Users } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import StatCard from '@/components/ui/StatCard';
import { wajibHalaman } from '@/lib/auth/session';
import { periodeAktif } from '@/lib/config';
import { labelPeriode } from '@/lib/periode';
import { dashboardDosen } from '@/lib/repositories/dashboardRepository';

export const metadata = { title: 'Dashboard' };

// P-20 (FR-010): MK yang diampu dosen sesi dan progres penilaian periode aktif.
export default async function Page() {
  const user = await wajibHalaman('DOSEN');
  const periode = periodeAktif();
  const d = user.profil ? await dashboardDosen(user.profil.dosenId, periode) : { jumlahMataKuliah: 0, totalPeserta: 0, belumDinilai: 0, mataKuliah: [] };

  return (
    <>
      <PageHeader eyebrow="Dashboard" title={`Selamat datang, ${user.nama}`} description={`Mata kuliah yang Anda ampu pada periode ${labelPeriode(periode)}`} />

      <div className="anim-stagger grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        <StatCard icon={BookOpen} label="Mata Kuliah Diampu" nilai={d.jumlahMataKuliah} href="/dosen/mata-kuliah" />
        <StatCard icon={Users} label="Total Peserta" nilai={d.totalPeserta} keterangan="Dari KRS yang disetujui" />
        <div className="col-span-2 lg:col-span-1">
          {d.belumDinilai > 0 ? (
            <StatCard icon={ClipboardCheck} label="Belum Dinilai" nilai={d.belumDinilai} accent keterangan="Peserta yang belum memiliki nilai" />
          ) : (
            <StatCard icon={ClipboardCheck} label="Belum Dinilai" nilai={0}>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-success">
                <CheckCircle2 size={14} aria-hidden /> Semua peserta sudah dinilai
              </p>
            </StatCard>
          )}
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-xs font-semibold uppercase tracking-[0.12em] text-slate">Mata Kuliah Saya</h2>
      {d.mataKuliah.length === 0 ? (
        <Card>
          <EmptyState icon={BookOpen} title="Anda belum ditetapkan sebagai pengampu mata kuliah." description="Hubungi bagian akademik." />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {d.mataKuliah.map((mk, i) => {
            const belum = mk.jumlahPeserta - mk.sudahDinilai;
            const persen = mk.jumlahPeserta ? (mk.sudahDinilai / mk.jumlahPeserta) * 100 : 0;
            return (
              <Card key={mk.id} reveal={(i % 3) * 120} className="flex flex-col p-5 transition-[translate,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-ivory-300 hover:shadow-md">
                <p className="text-xs font-semibold tracking-[0.06em] text-gold-700">
                  {mk.kode} · {mk.sks} SKS · Smt {mk.semester}
                </p>
                <h3 className="mt-1 font-semibold">{mk.nama}</h3>
                {mk.jumlahPeserta === 0 ? (
                  <p className="mt-4 flex-1 text-[13px] text-slate">Belum ada peserta pada periode ini.</p>
                ) : (
                  <div className="mt-4 flex-1 space-y-2 text-[13px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate">Peserta {mk.jumlahPeserta}</span>
                      {belum > 0 && <Badge variant="warning">{belum} belum dinilai</Badge>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate">Dinilai</span>
                      <span
                        className="h-2 flex-1 rounded-full bg-ivory-200"
                        role="progressbar"
                        aria-valuenow={mk.sudahDinilai}
                        aria-valuemin={0}
                        aria-valuemax={mk.jumlahPeserta}
                        aria-label={`Progres penilaian ${mk.kode}`}
                      >
                        <span className="anim-bar block h-2 rounded-full bg-navy-900" style={{ width: `${persen}%` }} />
                      </span>
                      <span className="font-medium tabular-nums">
                        {mk.sudahDinilai}/{mk.jumlahPeserta}
                      </span>
                    </div>
                  </div>
                )}
                <div className="mt-4 flex justify-end">
                  <Button size="sm" variant="secondary" href={`/dosen/mata-kuliah/${mk.id}`}>
                    Kelola Nilai
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
