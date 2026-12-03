import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

const GAYA = {
  info: ['bg-info-tint text-info', Info],
  success: ['bg-success-tint text-success', CheckCircle2],
  warning: ['bg-warning-tint text-warning', AlertTriangle],
  danger: ['bg-danger-tint text-danger', XCircle],
};

export default function Alert({ variant = 'info', children }) {
  const [warna, Ikon] = GAYA[variant];
  return (
    <div role={variant === 'danger' ? 'alert' : 'status'} className={`flex gap-2 rounded-md p-3 ${warna}`}>
      <Ikon size={16} className="mt-0.5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
