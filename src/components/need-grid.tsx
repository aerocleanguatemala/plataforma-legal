import Link from "next/link";

export function NeedGrid({ needs }: { needs: { slug: string; title: string; description: string }[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {needs.map((n) => (
        <Link
          key={n.slug}
          href={`/necesito/${n.slug}`}
          className="group border-l-2 border-gold/60 bg-white py-2 pl-6 pr-4 transition hover:border-brand"
        >
          <h3 className="text-lg font-medium">{n.title}</h3>
          <p className="mt-1 text-sm font-light leading-relaxed text-ink-soft">{n.description}</p>
          <span className="mt-3 inline-block text-xs font-medium uppercase tracking-[0.2em] text-brand">
            Ver opciones <span className="inline-block transition group-hover:translate-x-1">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
