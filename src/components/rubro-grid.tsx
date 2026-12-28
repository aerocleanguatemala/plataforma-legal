import Link from "next/link";
import { fotoDe } from "@/db/data/portada";
import { Foto } from "./foto";

type RubroTile = { id: string; slug: string; name: string; description: string; count: number };

/** Cuadros con foto de las áreas del catálogo: al tocar uno se abren sus servicios en /areas/[slug]. */
export function RubroGrid({ rubros }: { rubros: RubroTile[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {rubros.map((c) => (
        <li key={c.id} className="flex">
          <Link href={`/areas/${c.slug}`} className="group relative isolate flex min-h-[340px] w-full flex-col justify-end overflow-hidden rounded-[28px] bg-black p-6 text-white sm:min-h-[400px]">
            <Foto name={fotoDe(c.slug)} vertical={false} className="-z-10 transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/65 to-black/5" />
            <h3 className="titulo-marca text-xl font-normal!">{c.name}</h3>
            <p className="mt-3 leading-relaxed text-white/85">{c.description}</p>
            <span className="mt-4 font-medium text-[#f0c67c]">Ver los {c.count} servicios <span className="inline-block transition group-hover:translate-x-1">›</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
