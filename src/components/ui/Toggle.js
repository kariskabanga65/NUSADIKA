'use client';

// Toggle switch status akun (design.md §15.8). Knob diletakkan dengan flex (tanpa absolute)
// agar selalu berada di dalam track. Selalu disertai label untuk pembaca layar.
export default function Toggle({ checked, onChange, label, disabled, title }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex h-11 shrink-0 items-center rounded-full disabled:cursor-not-allowed disabled:opacity-50 md:h-8"
    >
      <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${checked ? 'bg-navy-900' : 'bg-slate-400'}`}>
        <span className={`block size-5 rounded-full bg-white shadow-xs transition-transform duration-200 ease-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </span>
    </button>
  );
}
