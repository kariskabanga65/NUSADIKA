import { Info } from 'lucide-react';
import FormGantiPassword from '@/components/features/profil/FormGantiPassword';
import PageHeader from '@/components/layout/PageHeader';
import { inisial } from '@/components/layout/inisial';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import { StatusMahasiswa } from '@/components/ui/StatusBadge';
import { wajibHalaman } from '@/lib/auth/session';
import { daftarMataKuliah } from '@/lib/repositories/mataKuliahRepository';
import { LABEL_ROLE } from '@/lib/roles';

export const metadata = { title: 'Profil' };

function Baris({ label, children }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-[13px] text-slate">{label}</dt>
      <dd className="text-sm sm:col-span-2">{children}</dd>
    </div>
  );
}

// P-40 (FR-055, FR-008): profil read-only per role + ganti password sendiri [ASUMSI A-018].
export default async function Page() {
  const user = await wajibHalaman();
  const p = user.profil;
  const mk = user.role === 'DOSEN' && p ? (await daftarMataKuliah({ dosenId: p.dosenId, sort: 'kode', limit: 100, offset: 0 })).data : [];

  return (
    <>
      <PageHeader eyebrow="Akun" title="Profil" />
      <div className="grid gap-4 lg:grid-cols-5 lg:gap-6">
        <Card className="p-5 lg:col-span-3 lg:p-6">
          <div className="flex items-center gap-4 border-b border-hairline pb-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-navy-900 text-lg font-semibold text-ivory" aria-hidden>
              {inisial(user.nama)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-serif text-xl font-semibold">{user.nama}</p>
              <div className="mt-1">
                <Badge dot={false} variant={user.role === 'ADMIN' ? 'admin' : 'outline'}>
                  {LABEL_ROLE[user.role]}
                </Badge>
              </div>
            </div>
          </div>
          <dl className="divide-y divide-hairline">
            {user.role === 'MAHASISWA' && p && (
              <>
                <Baris label="NIM">
                  <span className="tabular-nums">{p.nim}</span>
                </Baris>
                <Baris label="Program Studi">{p.programStudi}</Baris>
                <Baris label="Angkatan">{p.angkatan}</Baris>
                <Baris label="Status">
                  <StatusMahasiswa status={p.status} />
                </Baris>
              </>
            )}
            {user.role === 'DOSEN' && p && (
              <Baris label="NIDN">
                <span className="tabular-nums">{p.nidn}</span>
              </Baris>
            )}
            <Baris label="Email">{user.email}</Baris>
            {user.role === 'DOSEN' && (
              <Baris label="Mata Kuliah Diampu">
                {mk.length === 0 ? (
                  <span className="text-slate">Belum mengampu mata kuliah.</span>
                ) : (
                  <ul className="space-y-1">
                    {mk.map((m) => (
                      <li key={m.id}>
                        <span className="font-medium">{m.kode}</span> {m.nama} <span className="text-slate">· {m.sks} SKS</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Baris>
            )}
          </dl>
          {user.role !== 'ADMIN' && (
            <p className="mt-4 flex items-start gap-2 rounded-md bg-ivory-100 p-3 text-[13px] text-slate">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden /> Perubahan data profil dilakukan oleh bagian akademik.
            </p>
          )}
        </Card>
        <Card className="p-5 lg:col-span-2 lg:p-6" >
          <h2 id="keamanan" className="mb-1 scroll-mt-24 font-serif text-xl font-semibold">Keamanan</h2>
          <p className="mb-5 text-[13px] text-slate">Ganti password akun Anda.</p>
          <FormGantiPassword />
        </Card>
      </div>
    </>
  );
}
