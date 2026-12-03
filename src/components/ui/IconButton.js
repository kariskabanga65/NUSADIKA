import Link from 'next/link';

const kelas = 'grid size-11 place-items-center rounded-md text-slate transition-[background-color,color,transform] duration-150 hover:bg-ivory-100 hover:text-navy-900 active:scale-90 md:size-8';

export default function IconButton({ icon: Ikon, label, href, danger, ...props }) {
  const warna = danger ? 'hover:!bg-danger-tint hover:!text-danger' : '';
  if (href) {
    return (
      <Link href={href} aria-label={label} title={label} className={`${kelas} ${warna}`}>
        <Ikon size={16} aria-hidden />
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} title={label} className={`${kelas} ${warna}`} {...props}>
      <Ikon size={16} aria-hidden />
    </button>
  );
}
