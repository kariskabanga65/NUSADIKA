'use client';

import { useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function Input({ label, type = 'text', error, hint, icon: Ikon, required, ref, ...props }) {
  const id = useId();
  const [tampil, setTampil] = useState(false);
  const password = type === 'password';
  const idPesan = `${id}-pesan`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">
        {label}
        {required && <span className="text-danger" aria-hidden> *</span>}
      </label>
      <div className="relative">
        {Ikon && (
          <Ikon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate" aria-hidden />
        )}
        <input
          id={id}
          ref={ref}
          type={password && tampil ? 'text' : type}
          aria-required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? idPesan : undefined}
          className={[
            'h-12 w-full rounded-md border bg-white text-base placeholder:text-slate md:h-10 md:text-sm',
            'disabled:border-hairline disabled:bg-ivory-100 disabled:text-slate',
            error ? 'border-danger' : 'border-slate-400 hover:border-slate',
            Ikon ? 'pl-9' : 'pl-3',
            password ? 'pr-12' : 'pr-3',
          ].join(' ')}
          {...props}
        />
        {password && (
          <button
            type="button"
            onClick={() => setTampil((v) => !v)}
            aria-label={tampil ? 'Sembunyikan password' : 'Tampilkan password'}
            title={tampil ? 'Sembunyikan password' : 'Tampilkan password'}
            className="absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md text-slate hover:bg-ivory-100 md:size-9"
          >
            {tampil ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          </button>
        )}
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
