'use client';

import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import Skeleton from '@/components/ui/Skeleton';
import { GradeChip } from '@/components/ui/StatusBadge';
import { Table, Td, Th, Thead, Tr } from '@/components/ui/Table';
import { panggilApi } from '@/lib/api/klien';

// Rekap MK (FR-050) + drawer Peserta (FR-051, query yang sama dengan FR-041).
export default function TabelMataKuliah({ data, periode, labelPeriode }) {
  const [pilih, setPilih] = useState(null);
  const [hasil, setHasil] = useState({ id: null, data: null, error: '' });
  const maks = Math.max(1, ...data.map((r) => r.jumlahPeserta));

  useEffect(() => {
    if (!pilih) return;
    let batal = false;
    const qs = new URLSearchParams(periode).toString();
    panggilApi(`/api/mata-kuliah/${pilih.id}/peserta?${qs}`).then((res) => {
      if (!batal) setHasil({ id: pilih.id, data: res.ok ? res.data : null, error: res.ok ? '' : res.error.message });
    });
    return () => {
      batal = true;
    };
  }, [pilih, periode]);

  const detail = pilih && hasil.id === pilih.id ? hasil : null;

  return (
    <>
      <Table>
        <Thead>
          <Th className="sticky left-0 bg-ivory-100">Kode</Th>
          <Th>Mata Kuliah</Th>
          <Th align="right">SKS</Th>
          <Th align="right">Smt</Th>
          <Th>Dosen</Th>
          <Th className="min-w-48">Peserta</Th>
        </Thead>
        <tbody>
          {data.map((r) => (
            <Tr key={r.id}>
              <Td className="sticky left-0 bg-white font-medium">
                <button type="button" onClick={() => setPilih(r)} className="underline-offset-2 hover:underline" aria-label={`Lihat peserta ${r.kode}`}>
                  {r.kode}
                </button>
              </Td>
              <Td>
                <button type="button" onClick={() => setPilih(r)} className="text-left hover:underline">
                  {r.nama}
                </button>
              </Td>
              <Td align="right">{r.sks}</Td>
              <Td align="right">{r.semester}</Td>
              <Td className="text-slate">{r.dosen ?? '—'}</Td>
              <Td>
                <div className="flex items-center gap-3">
                  <span className="h-2 flex-1 rounded-full bg-ivory-200">
                    <span className="anim-bar block h-2 rounded-full bg-navy-900" style={{ width: `${(r.jumlahPeserta / maks) * 100}%` }} />
                  </span>
                  <span className="w-8 text-right font-medium tabular-nums">{r.jumlahPeserta}</span>
                </div>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>

      <Modal open={Boolean(pilih)} onClose={() => setPilih(null)} title={pilih ? `Peserta ${pilih.kode}` : 'Peserta'} drawer>
        {pilih && (
          <p className="mb-4 text-slate">
            {pilih.nama} · {labelPeriode}
          </p>
        )}
        {detail?.error ? (
          <Alert variant="danger">{detail.error}</Alert>
        ) : !detail ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : detail.data.peserta.length === 0 ? (
          <EmptyState icon={Users} title="Belum ada peserta" description="Tidak ada KRS disetujui untuk mata kuliah ini pada periode tersebut." />
        ) : (
          <>
            <p className="mb-3 text-[13px] font-medium">Jumlah peserta: {detail.data.ringkasan.jumlahPeserta}</p>
            <ul className="divide-y divide-hairline rounded-lg border border-hairline">
              {detail.data.peserta.map((p) => (
                <li key={p.detailKrsId} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.nama}</p>
                    <p className="text-xs tabular-nums text-slate">
                      {p.nim} · {p.programStudi}
                    </p>
                  </div>
                  <GradeChip huruf={p.nilai?.huruf} />
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>
    </>
  );
}
