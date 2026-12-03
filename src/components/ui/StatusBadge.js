import Badge from './Badge';

const MAHASISWA = { AKTIF: ['success', 'Aktif'], CUTI: ['warning', 'Cuti'], LULUS: ['info', 'Lulus'], NONAKTIF: ['neutral', 'Nonaktif'] };
const KRS = { DRAFT: ['neutral', 'Draft'], DIAJUKAN: ['warning', 'Menunggu'], DISETUJUI: ['success', 'Disetujui'], DITOLAK: ['danger', 'Ditolak'] };

export function StatusMahasiswa({ status }) {
  const [v, l] = MAHASISWA[status] ?? ['neutral', status];
  return <Badge variant={v}>{l}</Badge>;
}

export function StatusKrs({ status }) {
  const [v, l] = KRS[status] ?? ['neutral', status];
  return <Badge variant={v}>{l}</Badge>;
}

export function GradeChip({ huruf }) {
  if (!huruf) return <span className="italic text-slate">Belum dinilai</span>;
  const v = ['A', 'B+', 'B'].includes(huruf) ? 'outline' : ['C+', 'C'].includes(huruf) ? 'neutral' : 'danger';
  return (
    <Badge variant={v} dot={false}>
      {huruf}
    </Badge>
  );
}

export function StatusAkun({ aktif }) {
  return <Badge variant={aktif ? 'success' : 'neutral'}>{aktif ? 'Aktif' : 'Nonaktif'}</Badge>;
}
