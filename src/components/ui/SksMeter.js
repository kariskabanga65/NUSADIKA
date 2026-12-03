import { MAKS_SKS } from '@/lib/config';

// C-16: 24 segmen; segmen berlebih berwarna danger.
export default function SksMeter({ nilai, maks = MAKS_SKS }) {
  const segmen = Math.max(maks, nilai);
  return (
    <div>
      <div role="meter" aria-valuenow={nilai} aria-valuemin={0} aria-valuemax={maks} aria-label="Total SKS" className="flex flex-wrap gap-0.5">
        {Array.from({ length: segmen }, (_, i) => (
          <span key={i} className={`h-1.5 w-2 rounded-[1px] ${i < nilai ? (i >= maks ? 'bg-danger' : 'bg-navy-900') : 'bg-ivory-300'}`} />
        ))}
      </div>
      <p className="mt-2 text-[13px] font-medium tabular-nums">
        {nilai} / {maks} SKS
      </p>
    </div>
  );
}
