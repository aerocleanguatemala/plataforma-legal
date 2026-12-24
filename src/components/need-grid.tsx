import Link from "next/link";

export function NeedGrid({ needs }: { needs: { slug: string; title: string; description: string }[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      {needs.map((n) => (
        <Link key={n.slug} href={`/necesito/${n.slug}`} className="group bg-white p-7 transition hover:bg-[#fbf7ef]">
          <h3 className="font-display text-xl">{n.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{n.description}</p>
          <span className="mt-4 inline-block text-xs font-medium uppercase tracking-[0.2em] text-brand">
            Ver opciones <span className="inline-block transition group-hover:translate-x-1">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
