/**
 * Fases que ve el cliente en su portal, por servicio. BORRADOR: los nombres y tiempos los valida la firma.
 * Tipos especiales:
 * - "datos": se completa sola cuando el cliente envió sus datos y pagó.
 * - "revision": se completa cuando el abogado confirma que los datos están completos.
 * - "firma": el abogado agenda la firma (fecha y forma).
 * - "comprobante": el abogado adjunta el comprobante (p. ej., de ingreso al Registro) y el cliente lo ve.
 * - "entrega": al empezar, se cobra el saldo si el cliente eligió 50 % y 50 %; al terminar, la solicitud queda completada.
 */
export type PhaseKind = "datos" | "revision" | "firma" | "comprobante" | "entrega";
export type PhaseTemplate = { key: string; label: string; description: string; estimate?: string; kind?: PhaseKind };

const DATOS: PhaseTemplate = {
  key: "datos",
  kind: "datos",
  label: "Datos y pago recibidos",
  description: "Confirmamos que recibimos tus datos y tu pago.",
  estimate: "Inmediato",
};
const REVISION: PhaseTemplate = {
  key: "revision",
  kind: "revision",
  label: "Revisión de tus datos",
  description: "Tu abogado revisa que todo esté completo. Si falta algo, te avisamos qué corregir.",
  estimate: "1 a 2 días hábiles",
};

const SOCIEDAD: PhaseTemplate[] = [
  DATOS,
  REVISION,
  { key: "redaccion", label: "Redacción de la escritura", description: "Preparamos la escritura de constitución con tus datos.", estimate: "2 a 3 días hábiles" },
  {
    key: "firma",
    kind: "firma",
    label: "Firma de la escritura",
    description: "Coordinamos contigo el día de la firma: en nuestra oficina o enviándote la escritura a firma.",
    estimate: "Según tu disponibilidad",
  },
  {
    key: "ingreso",
    kind: "comprobante",
    label: "Ingreso al Registro Mercantil",
    description: "Presentamos la escritura en el Registro Mercantil y te enviamos el comprobante de ingreso.",
    estimate: "1 a 2 días hábiles después de la firma",
  },
  {
    key: "inscripcion",
    label: "Inscripción en el Registro Mercantil",
    description: "El Registro revisa e inscribe la sociedad. Este tiempo depende del Registro; si hay atrasos, te avisamos.",
    estimate: "1 a 2 semanas (depende del Registro)",
  },
  { key: "entrega", kind: "entrega", label: "Entrega", description: "Te entregamos la escritura y los documentos de inscripción de la sociedad.", estimate: "1 a 2 días hábiles" },
];

const GENERAL: PhaseTemplate[] = [
  DATOS,
  REVISION,
  { key: "trabajo", label: "Preparación", description: "Tu abogado prepara el documento o el trámite.", estimate: "Según el servicio" },
  { key: "entrega", kind: "entrega", label: "Entrega", description: "Te entregamos el resultado y los documentos.", estimate: "1 a 2 días hábiles" },
];

const REGISTRO: PhaseTemplate[] = [
  DATOS,
  REVISION,
  { key: "preparacion", label: "Preparación de la solicitud", description: "Preparamos los documentos para el registro o la entidad.", estimate: "2 a 3 días hábiles" },
  {
    key: "ingreso",
    kind: "comprobante",
    label: "Presentación ante la entidad",
    description: "Presentamos la solicitud y te enviamos el comprobante de ingreso.",
    estimate: "1 a 2 días hábiles",
  },
  {
    key: "tramite",
    label: "En trámite en la entidad",
    description: "La entidad revisa la solicitud. Este tiempo depende de la institución; si hay atrasos, te avisamos.",
    estimate: "Depende de la institución",
  },
  { key: "entrega", kind: "entrega", label: "Entrega", description: "Te entregamos la resolución o el certificado.", estimate: "1 a 2 días hábiles" },
];

const LITIGIO: PhaseTemplate[] = [
  DATOS,
  { ...REVISION, label: "Análisis del caso", description: "Tu abogado analiza el caso y la estrategia. Si falta información, te la pedimos." },
  { key: "presentacion", kind: "comprobante", label: "Preparación y presentación", description: "Redactamos y presentamos el escrito; te enviamos la constancia.", estimate: "Según el plazo del caso" },
  { key: "tramite", label: "En trámite", description: "El caso avanza ante el tribunal o la entidad. Los tiempos dependen de la institución; te avisamos de cada novedad.", estimate: "Depende de la institución" },
  { key: "entrega", kind: "entrega", label: "Resolución y cierre", description: "Te informamos la resolución y los siguientes pasos." },
];

/** Servicios con fases propias (por slug). */
const BY_SERVICE: Record<string, PhaseTemplate[]> = {
  "constitucion-de-sociedad-anonima": SOCIEDAD,
  "constitucion-de-sociedad-de-responsabilidad-limitada": SOCIEDAD,
  "constitucion-de-sociedad-emergente-o-de-emprendimiento": SOCIEDAD,
};

/** Rubros cuyo trabajo termina en un registro o una entidad pública. */
const REGISTRY_RUBROS = new Set(["propiedad-intelectual", "inmobiliario"]);

export function phasesFor(serviceSlug: string, rubroSlug: string | null | undefined, litigation: boolean): PhaseTemplate[] {
  if (BY_SERVICE[serviceSlug]) return BY_SERVICE[serviceSlug];
  if (litigation) return LITIGIO;
  if (rubroSlug && REGISTRY_RUBROS.has(rubroSlug)) return REGISTRO;
  return GENERAL;
}
