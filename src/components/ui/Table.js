// Gaya tabel data (design.md C-05 / §15.9).
export function Table({ children, redup }) {
  return (
    <div className={`overflow-x-auto transition-opacity ${redup ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[640px] border-collapse text-sm">{children}</table>
    </div>
  );
}

export function Thead({ children }) {
  return (
    <thead className="bg-ivory-100 text-xs uppercase tracking-[0.06em] text-slate">
      <tr className="h-11 [&>th]:font-semibold">{children}</tr>
    </thead>
  );
}

export function Th({ children, align = 'left', className = '' }) {
  return (
    <th scope="col" className={`px-4 ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}>
      {children}
    </th>
  );
}

export function Tr({ children }) {
  return <tr className="h-14 border-b border-hairline transition-colors duration-150 last:border-b-0 hover:bg-ivory-50">{children}</tr>;
}

export function Td({ children, align = 'left', className = '' }) {
  return <td className={`px-4 py-2 ${align === 'right' ? 'text-right tabular-nums' : ''} ${className}`}>{children}</td>;
}
