export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate">{eyebrow}</p>}
        <h1 className="mt-1 font-serif text-2xl/8 font-semibold md:text-[28px]/9">{title}</h1>
        <div className="anim-garis mt-2 h-0.5 w-8 bg-gold" aria-hidden />
        {description && <p className="mt-3 text-slate">{description}</p>}
      </div>
      {actions && <div className="anim-muncul flex flex-col gap-2 sm:flex-row" style={{ animationDelay: '150ms' }}>{actions}</div>}
    </div>
  );
}
