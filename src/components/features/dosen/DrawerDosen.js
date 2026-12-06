'use client';

import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import Skeleton from '@/components/ui/Skeleton';
import { StatusAkun } from '@/components/ui/StatusBadge';
import { panggilApi } from '@/lib/api/klien';

export default function DrawerDosen({ dosenId, onClose }) {
  const [hasil, setHasil] = useState({ id: null, data: null, error: '' });

  useEffect(() => {
    if (!dosenId) {
      setHasil({ id: null, data: null, error: '' }); // buang data lama agar tidak tampil sekilas saat dibuka lagi
      return;
    }
    let batal = false;
    panggilApi(`/api/dosen/${dosenId}`).then((res) => {
      if (!batal) setHasil({ id: dosenId, data: res.ok ? res.data : null, error: res.ok ? '' : res.error.message });
    });
    return () => {
      batal = true;
    };
  }, [dosenId]);

  const d = hasil.id === dosenId ? hasil.data : null;
  const error = hasil.id === dosenId ? hasil.error : '';

  return (
    <Modal open={Boolean(dosenId)} onClose={onClose} title="Detail Dosen" drawer>
      {error ? (
        <Alert variant="danger">{error}</Alert>
      ) : !d ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <p className="font-serif text-xl font-semibold">{d.nama}</p>
            <p className="tabular-nums text-slate">NIDN {d.nidn}</p>
            <p className="mt-2">{d.email}</p>
            <div className="mt-2">
              <StatusAkun aktif={d.akunAktif} />
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate">Mata kuliah diampu ({d.mataKuliah.length})</h3>
            {d.mataKuliah.length === 0 ? (
              <EmptyState icon={BookOpen} title="Belum mengampu mata kuliah" headingLevel="h4" />
            ) : (
              <ul className="divide-y divide-hairline rounded-lg border border-hairline">
                {d.mataKuliah.map((mk) => (
                  <li key={mk.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{mk.kode}</p>
                      <p className="truncate text-[13px] text-slate">{mk.nama}</p>
                    </div>
                    <p className="shrink-0 text-right text-[13px] text-slate">
                      {mk.sks} SKS · Smt {mk.semester}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}