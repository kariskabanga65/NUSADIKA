export default function EmptyState({ icon: Ikon, code, title, description, action, headingLevel: Judul = 'h2' }) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-ivory-200">
        <Ikon size={32} strokeWidth={1.75} aria-hidden />
      </div>
      {code && <p className="mt-4 font-serif text-5xl font-semibold">{code}</p>}
      <Judul className="mt-4 text-base font-semibold">{title}</Judul>
      {description && <p className="mt-1 max-w-sm text-slate">{description}</p>}
      {action && <div className="mt-6 w-full sm:w-auto [&>*]:w-full">{action}</div>}
    </div>
  );
}
