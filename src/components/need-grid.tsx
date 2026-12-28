import Link from "next/link";

export function NeedGrid({ needs }: { needs: { slug: string; title: string; description: string }[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {needs.map((n) => (
        <li key={n.slug} className="flex">
          <Link href={`/necesito/${n.slug}`} className="group flex w-full flex-col rounded-3xl bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10">
            <h3 className="text-2xl leading-snug">{n.title}</h3>
            <p className="mt-2 flex-1 leading-relaxed text-ink-soft">{n.description}</p>
            <span className="mt-5 font-medium text-brand">Ver opciones <span className="inline-block transition group-hover:translate-x-1">›</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
