'use client';

import { useId } from 'react';
import { AlertCircle } from 'lucide-react';

export default function Textarea({ label, error, hint, required, ...props }) {
  const id = useId();
  const idPesan = `${id}-pesan`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">
        {label}
        {required && <span className="text-danger" aria-hidden> *</span>}
      </label>
      <textarea
        id={id}
        aria-required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? idPesan : undefined}
        className={`min-h-24 w-full rounded-md border bg-white p-3 text-base md:text-sm ${error ? 'border-danger' : 'border-slate-400 hover:border-slate'}`}
        {...props}
      />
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
