import Link from 'next/link';
import AngkaAnimasi from './AngkaAnimasi';

// C-04 Statistic Card. accent = garis emas di sisi atas (satu per layar, PR-02); kecil = varian laporan.
export default function StatCard({ icon: Ikon, label, nilai, keterangan, href, accent = false, kecil = false, children }) {
  const isi = (
    <>
      {accent && <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-lg bg-gold" aria-hidden />}
      <div className="flex items-start gap-3">
        {Ikon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-ivory-200 max-sm:hidden" aria-hidden>
            <Ikon size={20} strokeWidth={1.75} />
          </span>
        )}
        <p className="text-[13px] text-slate">{label}</p>
      </div>
      <p className={`mt-3 font-serif font-semibold tabular-nums ${kecil ? 'text-2xl' : 'text-[32px]/10'}`}>
        <AngkaAnimasi nilai={nilai} />
      </p>
      {keterangan && <p className="mt-1 text-xs text-slate">{keterangan}</p>}
      {children}
    </>
  );
  const kelas = `relative block rounded-lg border border-hairline bg-white shadow-xs ${kecil ? 'p-4' : 'p-5 lg:p-6'}`;
  if (!href) return <div className={kelas}>{isi}</div>;
  return (
    <Link href={href} className={`${kelas} transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-navy-300 hover:shadow-md active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700`}>
      {isi}
    </Link>
  );
}
