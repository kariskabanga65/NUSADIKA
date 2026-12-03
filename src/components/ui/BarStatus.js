export const WARNA_KRS = { DISETUJUI: 'bg-success', DIAJUKAN: 'bg-warning', DRAFT: 'bg-slate-400', DITOLAK: 'bg-danger' };
export const LABEL_KRS = { DISETUJUI: 'Disetujui', DIAJUKAN: 'Diajukan', DRAFT: 'Draft', DITOLAK: 'Ditolak' };
const URUTAN = ['DISETUJUI', 'DIAJUKAN', 'DRAFT', 'DITOLAK'];

// Bar tersegmen (div proporsional, bukan library chart) + legenda berangka (design.md §9).
export default function BarStatus({ perStatus, label = 'Status KRS' }) {
  const total = URUTAN.reduce((s, k) => s + (perStatus[k] ?? 0), 0);
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-ivory-200" role="img" aria-label={`${label}: ${URUTAN.map((s) => `${LABEL_KRS[s]} ${perStatus[s] ?? 0}`).join(', ')}`}>
        {total > 0 && (
          <div className="anim-bar flex w-full">
            {URUTAN.map((s) => (perStatus[s] ? <span key={s} className={WARNA_KRS[s]} style={{ width: `${(perStatus[s] / total) * 100}%` }} /> : null))}
          </div>
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
        {URUTAN.map((s) => (
          <li key={s} className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${WARNA_KRS[s]}`} aria-hidden />
            <span className="text-slate">{LABEL_KRS[s]}</span>
            <span className="ml-auto font-semibold tabular-nums">{perStatus[s] ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
