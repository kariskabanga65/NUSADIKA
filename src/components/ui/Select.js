'use client';

import { useId } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

export default function Select({ label, error, hint, required, options, placeholder, ...props }) {
  const id = useId();
  const idPesan = `${id}-pesan`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">
        {label}
        {required && <span className="text-danger" aria-hidden> *</span>}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? idPesan : undefined}
          className={[
            'h-12 w-full appearance-none rounded-md border bg-white pl-3 pr-9 text-base md:h-10 md:text-sm',
            'disabled:border-hairline disabled:bg-ivory-100 disabled:text-slate',
            error ? 'border-danger' : 'border-slate-400 hover:border-slate',
          ].join(' ')}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden />
      </div>
      {error ? (
        <p id={idPesan} className="mt-1.5 flex items-center gap-1 text-xs text-danger">
          <AlertCircle size={14} aria-hidden /> {error}
        </p>
      ) : (
        hint && <p id={idPesan} className="mt-1.5 text-xs text-slate">{hint}</p>
      )}
    </div>
  );
}
