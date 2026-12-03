export default function Logo({ gelap = false, ringkas = false }) {
  return (
    <span className="flex items-center gap-3">
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-md font-serif text-lg font-semibold ${gelap ? 'border border-navy-700 bg-navy-800 text-ivory' : 'bg-navy-900 text-ivory'}`}
        aria-hidden
      >
        <span className="border-b-2 border-gold leading-5">N</span>
      </span>
      <span className={`font-serif font-semibold tracking-[0.18em] ${gelap ? 'text-ivory' : 'text-navy-900'} ${ringkas ? 'sr-only' : ''}`}>
        NUSADIKA
      </span>
    </span>
  );
}
