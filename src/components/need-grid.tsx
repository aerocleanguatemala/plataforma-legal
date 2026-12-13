import Link from "next/link";

export function NeedGrid({ needs }: { needs: { slug: string; title: string; description: string }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {needs.map((n, i) => {
        const featured = i === 0;
        return (
          <Link
            key={n.slug}
            href={`/necesito/${n.slug}`}
            className={`group flex flex-col rounded-3xl p-6 transition hover:-translate-y-1 ${featured ? "bg-brand text-white" : "bg-paper hover:bg-brand-soft"}`}
          >
            <h3 className="text-xl font-bold leading-tight">{n.title}</h3>
            <p className={`mt-2 flex-1 text-sm leading-relaxed ${featured ? "text-white/80" : "text-ink-soft"}`}>{n.description}</p>
            <span
              aria-hidden="true"
              className={`mt-5 grid h-10 w-10 place-items-center rounded-full text-lg transition group-hover:translate-x-1 ${featured ? "bg-white text-brand" : "bg-ink text-white"}`}
            >
              →
            </span>
            <span className="sr-only">Ver opciones</span>
          </Link>
        );
      })}
    </div>
  );
}
