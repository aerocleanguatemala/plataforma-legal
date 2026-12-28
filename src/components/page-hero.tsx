import Link from "next/link";
import { Fragment } from "react";
import { Foto } from "./foto";
import { TrustNote } from "./trust-note";

type Crumb = { href: string; label: string };

/** Encabezado con foto de las páginas del catálogo, igual al de la portada: letra blanca sobre la foto oscurecida. */
export function PageHero({ foto, title, description, crumbs = [], trust = false, compact = false, children }: {
  foto: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  trust?: boolean;
  /** Fichas: menos alto y título en minúsculas, porque los nombres son largos. */
  compact?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden bg-black text-white">
      <Foto name={foto} priority vertical={false} className="-z-10" />
      <div className="absolute inset-0 -z-10 bg-black/35" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/60 to-black/10" />
      <div className={`mx-auto flex max-w-6xl flex-col justify-end px-5 pb-10 pt-8 sm:pb-14 ${compact ? "min-h-[300px] sm:min-h-[360px]" : "min-h-[380px] sm:min-h-[500px]"}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Ubicación" className="mb-auto pb-14 text-sm text-white/80">
            {crumbs.map((c, i) => (
              <Fragment key={c.href}>
                {i > 0 && <span className="mx-2" aria-hidden="true">/</span>}
                <Link href={c.href} className="hover:text-white hover:underline">{c.label}</Link>
              </Fragment>
            ))}
          </nav>
        )}
        <h1 className={compact ? "max-w-4xl text-balance text-4xl leading-[1.1] sm:text-6xl" : "titulo-marca max-w-4xl text-balance text-3xl sm:text-6xl"}>{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-white/90">{description}</p>}
        {trust && <TrustNote dark className="mt-5" />}
        {children}
      </div>
    </header>
  );
}
