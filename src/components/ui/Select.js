'use client';

import { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import SelectMenu from './SelectMenu';

export default function Select({
  label,
  error,
  hint,
  required,
  options,
  placeholder,
  name,
  value,
  onChange,
  disabled,
  searchable,
}) {
  const id = useId();
  const idPesan = `${id}-pesan`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">
        {label}
        {required && <span className="text-danger" aria-hidden> *</span>}
      </label>
      {name && <input type="hidden" name={name} value={value ?? ''} />}
      <SelectMenu
        id={id}
        value={value}
        onValueChange={(v) => onChange?.({ target: { name, value: v } })}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        error={Boolean(error)}
        searchable={searchable}
        ariaRequired={required}
        ariaInvalid={error ? true : undefined}
        ariaDescribedBy={error || hint ? idPesan : undefined}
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
