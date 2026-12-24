import { SINONIMOS } from "@/db/data/sinonimos";

/** Lo mínimo de cada servicio que necesita el buscador en el navegador. */
export type SearchItem = {
  slug: string;
  name: string;
  summary: string;
  category: string;
  area: string;
  /** Frases del cliente que llevan a este servicio ("Me deben dinero"). */
  phrases: string[];
  pricingType: "fixed" | "variable" | "custom";
  priceConfirmed: boolean;
  from: number | null;
  currency: string;
};

const VACIAS = new Set(
  ("a al algo alguien ante como con cual de del desde donde e el ella en es esta este esto estoy gustaria ha hacer hago hay ir la las le les lo los " +
    "me mi mis muy necesito no nos o para pero por porque puedo que quien quiero quisiera se ser si sin sobre son su sus te tengo tramite tu un una unas uno unos y ya yo").split(" "),
);

/** "¿S.A.? Constitución" → "sa constitucion" */
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Quita el plural: contratos → contrato, acciones → accion. */
function singular(w: string) {
  if (w.length > 5 && /[^aeiou]es$/.test(w)) return w.slice(0, -2);
  return w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w;
}

const words = (text: string) => normalize(text).split(" ").filter(Boolean).map(singular);

function queryTokens(query: string) {
  const raw = normalize(query).split(" ").filter(Boolean);
  return raw.filter((w) => !VACIAS.has(w)).map(singular);
}

/** ¿Se llega de una palabra a la otra con un solo error de dedo (letra de más, de menos, cambiada o invertida)? */
function oneTypo(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

/** Misma familia: registrar y registro, constituir y constitución. */
function sameRoot(a: string, b: string) {
  return a.length >= 6 && b.length >= 6 && a.slice(0, 6) === b.slice(0, 6);
}

/** 1 = palabra igual, 0.8 = empieza igual, 0.6 = misma raíz, 0.5 = error de dedo, 0 = no coincide. */
function wordMatch(token: string, list: string[]) {
  let best = 0;
  for (const w of list) {
    if (w === token) return 1;
    if (token.length >= 2 && w.startsWith(token)) best = Math.max(best, token.length > 2 ? 0.8 : 0.4);
    else if (sameRoot(token, w)) best = Math.max(best, 0.6);
    else if (token.length >= 5 && oneTypo(token, w.length > token.length + 1 ? w.slice(0, token.length) : w)) best = Math.max(best, 0.5);
  }
  return best;
}

function synonyms(token: string) {
  return SINONIMOS.filter(({ dice }) =>
    dice.some((d) => (d.length <= 3 ? token === d : token.startsWith(d) || (token.length >= 4 && d.startsWith(token)))),
  ).flatMap(({ busca }) => busca.map(singular));
}

type Fields = { name: string[]; summary: string[]; group: string[]; phrases: string[] };

function fieldScore(token: string, f: Fields) {
  return Math.max(
    10 * wordMatch(token, f.name),
    5 * wordMatch(token, f.phrases),
    4 * wordMatch(token, f.group),
    3 * wordMatch(token, f.summary),
  );
}

export function createSearch<T extends SearchItem>(items: T[]) {
  const index = items.map((item) => ({
    item,
    // Lo que va entre paréntesis en el nombre aclara, no alarga.
    length: words(item.name.replace(/\(.*?\)/g, "")).length,
    fields: { name: words(item.name), summary: words(item.summary), group: words(`${item.category} ${item.area}`), phrases: words(item.phrases.join(" ")) },
  }));

  return (query: string, limit = 7): T[] => {
    const tokens = queryTokens(query).map((t) => ({ t, syn: synonyms(t) }));
    if (!tokens.length) return [];
    const ranked = index
      .map(({ item, fields, length }) => {
        let score = 0;
        let hits = 0;
        for (const { t, syn } of tokens) {
          const s = Math.max(fieldScore(t, fields), ...syn.map((x) => 0.75 * fieldScore(x, fields)));
          if (s > 0) hits++;
          score += s;
        }
        // Pesa más el servicio que responde a todo lo escrito; a igualdad, el de nombre más corto.
        return { item, score: (score * hits) / tokens.length - length * 0.05 };
      })
      .filter((r) => r.score > 1)
      .sort((a, b) => b.score - a.score);
    const top = ranked[0]?.score ?? 0;
    return ranked.filter((r) => r.score >= top * 0.4).slice(0, limit).map((r) => r.item);
  };
}
