"use client";

import Link from "next/link";
import { flushSync } from "react-dom";
import { useId, useMemo, useRef, useState } from "react";
import { PriceTag } from "@/components/price-tag";
import { createSearch, normalize, type SearchItem } from "@/lib/search";

/** Se pide una sola vez por visita, al enfocar cualquier buscador. Si falla, se reintenta en el siguiente intento. */
let pending: Promise<SearchItem[]> | null = null;
function loadIndex() {
  pending ??= fetch("/api/buscador")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      pending = null;
      throw e;
    });
  return pending;
}

const EJEMPLOS = ["Me deben dinero", "Alquilar un local", "Registrar mi marca", "Dar un poder"];

function Lupa({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

/** Buscador del catálogo: escribe en tus palabras y muestra los servicios que aplican. */
export function ServiceSearch({ className = "", inline = false, onNavigate }: { className?: string; inline?: boolean; onNavigate?: () => void }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const search = useMemo(() => (items ? createSearch(items) : null), [items]);
  const results = useMemo(() => (search ? search(query) : []), [search, query]);
  const typed = normalize(query).length > 1;
  const showPanel = typed && (inline || open);
  const showList = showPanel && results.length > 0;

  function load() {
    if (items) return;
    setFailed(false);
    loadIndex().then(setItems, () => setFailed(true));
  }
  function write(text: string) {
    load();
    setQuery(text);
    setActive(0);
    setOpen(true);
  }
  function leave() {
    setOpen(false);
    onNavigate?.();
  }
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open && !inline) setOpen(false);
    if (!showList) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <div
      ref={root}
      className={`relative text-left text-ink ${className}`}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (showList) document.getElementById(`${id}-${active}`)?.click();
          else input.current?.focus();
        }}
        className="flex items-center gap-3 overflow-hidden rounded-full border border-ink/20 bg-white pl-5 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand"
      >
        <Lupa className="h-5 w-5 shrink-0 text-brand" />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => write(e.target.value)}
          onFocus={() => {
            load();
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-label="Busca el servicio que necesitas"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList ? `${id}-${active}` : undefined}
          placeholder="Escribe qué necesitas"
          autoComplete="off"
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent py-3.5 text-base outline-none! placeholder:text-ink-soft"
        />
        <button className="self-stretch bg-gold px-5 text-sm font-medium text-ink hover:brightness-110 sm:px-7">Buscar</button>
      </form>

      {!typed && (
        <p data-ejemplos className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink-soft in-[.sobre-negro]:justify-center">
          Por ejemplo:
          {EJEMPLOS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                write(t);
                input.current?.focus();
              }}
              className="rounded-full border border-line bg-white px-3 py-1 text-ink hover:border-brand"
            >
              {t}
            </button>
          ))}
        </p>
      )}

      {showPanel && (
        <div className={inline ? "mt-3" : "absolute inset-x-0 top-full z-10 mt-2 max-h-[60vh] overflow-y-auto rounded-3xl border border-line bg-white shadow-xl shadow-ink/10"}>
          <ul id={`${id}-list`} role="listbox" aria-label="Servicios encontrados" className="divide-y divide-line">
            {results.map((s, i) => (
              <li key={s.slug} role="presentation">
                <Link
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  href={`/servicios/${s.slug}`}
                  onClick={leave}
                  onMouseMove={() => setActive(i)}
                  className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${i === active ? "bg-brand-soft" : ""}`}
                >
                  <span className="min-w-0">
                    <span className="block font-medium leading-snug">{s.name}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{s.category}</span>
                  </span>
                  <span className="shrink-0">
                    <PriceTag pricingType={s.pricingType} from={s.from} currency={s.currency} priceConfirmed={s.priceConfirmed} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p role="status" className={results.length ? "sr-only" : "px-4 py-4 text-sm text-ink-soft"}>
            {results.length
              ? `${results.length} servicios encontrados`
              : failed
                ? "No pudimos cargar la búsqueda. Intenta de nuevo o mira todos los servicios."
                : search
                  ? "No encontramos un servicio con esas palabras. Prueba con otras o cuéntanos tu caso."
                  : "Buscando…"}
          </p>
          {(results.length > 0 || search || failed) && (
            <p className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-4 py-3 text-sm">
              <Link href="/contacto" onClick={leave} className="font-medium text-brand hover:underline">¿No es lo que buscas? Escríbenos</Link>
              <Link href="/servicios" onClick={leave} className="font-medium text-brand hover:underline">Ver todos los servicios</Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Lupa del encabezado: abre el buscador encima de cualquier página. */
export function SearchButton({ className = "" }: { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Cambia en cada apertura para empezar con la búsqueda limpia.
  const [session, setSession] = useState(0);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        aria-label="Buscar un servicio"
        title="Buscar un servicio"
        aria-haspopup="dialog"
        onClick={() => {
          // Primero se pinta el buscador nuevo; si no, el foco quedaría en el que se reemplaza.
          flushSync(() => setSession((n) => n + 1));
          dialog.current?.showModal();
          dialog.current?.querySelector("input")?.focus();
        }}
        className={className}
      >
        <Lupa />
      </button>
      <dialog
        ref={dialog}
        aria-label="Buscar un servicio"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="mx-auto mt-[8vh] max-h-[84vh] w-[min(42rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-paper p-0 text-ink shadow-2xl backdrop:bg-black/60"
      >
        <div className="p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xl">¿Qué necesitas?</p>
            <button type="button" onClick={close} className="rounded-sm px-2 py-1 text-sm text-ink-soft hover:text-ink">Cerrar</button>
          </div>
          <ServiceSearch key={session} inline onNavigate={close} />
        </div>
      </dialog>
    </>
  );
}
