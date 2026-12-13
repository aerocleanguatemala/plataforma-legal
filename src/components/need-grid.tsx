import Link from "next/link";

export function NeedGrid({ needs }: { needs: { slug: string; title: string; description: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {needs.map((n) => (
        <Link
          key={n.slug}
          href={`/necesito/${n.slug}`}
          className="group rounded-2xl border border-line bg-white p-5 transition hover:border-brand/40 hover:shadow-lg hover:shadow-ink/5"
        >
          <h3 className="font-semibold leading-snug">{n.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{n.description}</p>
          <span className="mt-3 inline-block text-sm font-medium text-brand transition group-hover:translate-x-0.5">Ver opciones →</span>
        </Link>
      ))}
    </div>
  );
}
