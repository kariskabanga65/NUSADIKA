import Reveal from './Reveal';

// reveal: true atau jeda (ms) → kartu muncul perlahan saat discroll, seperti di beranda.
export default function Card({ className = '', reveal, children }) {
  const kelas = `rounded-lg border border-hairline bg-white shadow-xs ${className}`;
  if (reveal === undefined || reveal === false) return <div className={kelas}>{children}</div>;
  return (
    <Reveal delay={typeof reveal === 'number' ? reveal : 0} className={kelas}>
      {children}
    </Reveal>
  );
}
