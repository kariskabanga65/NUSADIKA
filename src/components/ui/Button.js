import Link from 'next/link';
import { Loader2 } from 'lucide-react';

const VARIAN = {
  primary: 'efek-kilau bg-navy-900 text-white hover:bg-navy-800',
  secondary: 'border border-slate-400 bg-white text-navy-900 hover:bg-ivory-50',
  ghost: 'text-navy-900 hover:bg-ivory-100',
  danger: 'bg-danger text-white hover:brightness-95',
  'danger-outline': 'border border-danger bg-white text-danger hover:bg-danger-tint',
};

const UKURAN = {
  sm: 'h-8 px-3 text-[13px] max-md:h-11',
  md: 'h-10 px-4 text-sm max-md:h-11',
  lg: 'h-12 px-5 text-[15px]',
};

function kelas(variant, size, className) {
  return [
    'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[background-color,color,transform,box-shadow] duration-150',
    'active:not-disabled:scale-[0.97]',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIAN[variant],
    UKURAN[size],
    className,
  ].join(' ');
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel,
  href,
  className = '',
  children,
  disabled,
  ...props
}) {
  if (href) {
    return (
      <Link href={href} className={kelas(variant, size, className)} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={kelas(variant, size, className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
