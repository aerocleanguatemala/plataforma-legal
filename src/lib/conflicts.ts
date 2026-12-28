/**
 * Búsqueda de posibles conflictos de interés.
 *
 * Función pura: recibe los nombres a revisar y las partes conocidas de solicitudes anteriores,
 * y devuelve coincidencias. El sistema solo SUGIERE: la conclusión la registra el abogado.
 * Los criterios de qué constituye conflicto los define la firma (pendiente de validación legal).
 */

export type PartyRole = "cliente" | "contraparte";

export type KnownParty = {
  requestId: string;
  reference: string;
  serviceName: string;
  status: string;
  role: PartyRole;
  name: string;
};

export type ConflictMatch = {
  term: string;
  termRole: PartyRole;
  matchedName: string;
  matchedRole: PartyRole;
  reference: string;
  requestId: string;
  serviceName: string;
  status: string;
  /** exacta: mismo nombre normalizado; parcial: comparten la mayoría de palabras. */
  kind: "exacta" | "parcial";
  /** alta: la persona aparece del lado contrario en otro asunto; info: aparece del mismo lado. */
  severity: "alta" | "info";
};

/** Palabras que no distinguen a una persona o empresa. */
const STOPWORDS = new Set([
  "de", "del", "la", "las", "el", "los", "y", "e", "en",
  "sa", "s", "a", "sociedad", "anonima", "srl", "ltda", "limitada", "responsabilidad",
  "cia", "compania", "comercial", "grupo", "corporacion", "inc", "llc", "corp",
]);

export function normalizeName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function nameTokens(raw: string): string[] {
  return [...new Set(normalizeName(raw).split(" ").filter((t) => t.length >= 2 && !STOPWORDS.has(t)))];
}

/** Clave para encontrar el mismo cliente escrito de otra forma ("Atlas, S.A." = "ATLAS SOCIEDAD ANONIMA"). */
export function nameKey(raw: string): string {
  return [...nameTokens(raw)].sort().join(" ");
}

/** Compara dos nombres. Devuelve el tipo de coincidencia o null. */
export function compareNames(a: string, b: string): "exacta" | "parcial" | null {
  const ta = nameTokens(a);
  const tb = nameTokens(b);
  if (ta.length === 0 || tb.length === 0) return null;
  const ka = [...ta].sort().join(" ");
  const kb = [...tb].sort().join(" ");
  if (ka === kb) return "exacta";
  const setB = new Set(tb);
  const shared = ta.filter((t) => setB.has(t)).length;
  const minLen = Math.min(ta.length, tb.length);
  // Al menos dos palabras en común y que cubran casi todo el nombre más corto.
  if (shared >= 2 && shared / minLen >= 0.66) return "parcial";
  return null;
}

/** Separa un texto libre con varias contrapartes ("Empresa X, Juan Pérez y María López"). */
export function splitNames(raw: string): string[] {
  return raw
    .split(/[\n;,]|\s+y\s+|\s+e\s+/i)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => nameTokens(s).length > 0)
    .slice(0, 20);
}

export function findConflicts(
  terms: { name: string; role: PartyRole }[],
  parties: KnownParty[],
): ConflictMatch[] {
  const out: ConflictMatch[] = [];
  const seen = new Set<string>();
  for (const term of terms) {
    for (const p of parties) {
      // Un cliente que vuelve no es conflicto; se omite cliente↔cliente.
      if (term.role === "cliente" && p.role === "cliente") continue;
      const kind = compareNames(term.name, p.name);
      if (!kind) continue;
      const key = `${term.name}|${p.requestId}|${p.role}|${p.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        term: term.name,
        termRole: term.role,
        matchedName: p.name,
        matchedRole: p.role,
        reference: p.reference,
        requestId: p.requestId,
        serviceName: p.serviceName,
        status: p.status,
        kind,
        severity: term.role !== p.role ? "alta" : "info",
      });
    }
  }
  const rank = (m: ConflictMatch) => (m.severity === "alta" ? 0 : 2) + (m.kind === "exacta" ? 0 : 1);
  return out.sort((a, b) => rank(a) - rank(b));
}
