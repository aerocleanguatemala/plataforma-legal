/**
 * Números y fechas en letras, como se acostumbra en documentos legales en español.
 * Formato pendiente de validación de la firma.
 */
const UNIDADES = [
  "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez",
  "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte",
  "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve",
];
const DECENAS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CENTENAS = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

/** "uno" → "un" delante de sustantivo masculino (un millón, veintiún mil, un quetzal). */
const apocopar = (s: string) => s.replace(/veintiuno$/, "veintiún").replace(/(^| )uno$/, "$1un");

function hasta999(n: number): string {
  if (n < 30) return UNIDADES[n];
  if (n < 100) {
    const d = Math.floor(n / 10), u = n % 10;
    return u ? `${DECENAS[d]} y ${UNIDADES[u]}` : DECENAS[d];
  }
  if (n === 100) return "cien";
  const c = Math.floor(n / 100), r = n % 100;
  return r ? `${CENTENAS[c]} ${hasta999(r)}` : CENTENAS[c];
}

/** Entero no negativo en letras (hasta 999 999 999 999). */
export function numeroEnLetras(n: number, opts: { apocope?: boolean } = {}): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999_999) throw new RangeError("Número fuera de rango");
  if (n === 0) return "cero";
  const millones = Math.floor(n / 1_000_000);
  const miles = Math.floor((n % 1_000_000) / 1000);
  const resto = n % 1000;
  const partes: string[] = [];
  if (millones) partes.push(millones === 1 ? "un millón" : `${apocopar(numeroEnLetras(millones))} millones`);
  if (miles) partes.push(miles === 1 ? "mil" : `${apocopar(hasta999(miles))} mil`);
  if (resto) partes.push(hasta999(resto));
  const s = partes.join(" ");
  return opts.apocope ? apocopar(s) : s;
}

/** Monto en centavos → "cinco mil quetzales con cincuenta centavos". */
export function montoEnLetras(centavos: number): string {
  const q = Math.floor(centavos / 100), c = centavos % 100;
  const parteQ = q === 1 ? "un quetzal" : `${numeroEnLetras(q, { apocope: true })} quetzales`;
  if (!c) return `${parteQ} ${q === 1 ? "exacto" : "exactos"}`;
  return `${parteQ} con ${c === 1 ? "un centavo" : `${numeroEnLetras(c, { apocope: true })} centavos`}`;
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Fecha en Guatemala → "ocho de diciembre de dos mil veintiséis". */
export function fechaEnLetras(d: Date): string {
  const [y, m, day] = d.toLocaleDateString("en-CA", { timeZone: "America/Guatemala" }).split("-").map(Number);
  return `${day === 1 ? "uno" : numeroEnLetras(day)} de ${MESES[m - 1]} de ${numeroEnLetras(y)}`;
}

export function fechaCorta(d: Date): string {
  return d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", day: "numeric", month: "long", year: "numeric" });
}
