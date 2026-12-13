/**
 * Honorarios que dio el fundador (13 dic, noche). Montos en quetzales, SIN IVA: la plataforma suma el 12 %.
 * Los costos oficiales (timbres, registros, impuestos) van aparte, en costos-oficiales.ts.
 * Los litigios no tienen precio fijo: siguen como cotización personalizada.
 * scripts/servicios-nuevos.mts aplica estos precios y marca el precio como confirmado.
 */
export type Precio =
  | number
  | {
      q?: number;
      /** "Aplican restricciones": el precio cubre un caso estándar. */
      restricciones?: true;
      /** Precio por hora. */
      porHora?: true;
      /** Sin precio fijo: el abogado cotiza. */
      cotizar?: true;
    };

/** US$ 100 la hora, al tipo de cambio aproximado de Q 7.75 por dólar (por confirmar). */
export const HORA = 775;

const R = (q: number): Precio => ({ q, restricciones: true });
const H: Precio = { q: HORA, porHora: true };

/** Todo lo que el fundador no detalló, salvo litigios: Q 5,000 "solo para ver cómo queda la mate". */
export const PRECIO_GENERAL = 5000;

export const PRECIOS: Record<string, Precio> = {
  // Corporativo: constitución (por debajo del arancel)
  "constitucion-de-sociedad-anonima": 4500,
  "constitucion-de-sociedad-de-responsabilidad-limitada": 4500,
  "constitucion-de-sociedad-emergente-o-de-emprendimiento": 4500,
  "consulta-y-reserva-de-nombre-de-empresa-o-sociedad": 1200,
  // Asambleas y actas
  "acta-de-asamblea-de-accionistas": 1500,
  "resoluciones-del-organo-de-administracion": 1500,
  "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": 1500,
  // Representantes y nombramientos
  "nombramiento-o-remocion-de-representante-legal": 2500,
  "inscripcion-de-auxiliar-de-comercio-gerente-factor-agente": 2500,
  // Acciones, capital y socios
  "transmision-de-acciones": 2500,
  "emision-de-titulos-de-acciones": 2500,
  "aumento-de-capital": 4500,
  "aportacion-de-bienes-a-una-sociedad": 6000,
  "reduccion-de-capital": 6000,
  "acuerdo-de-accionistas": R(8000),
  "actualizacion-de-datos-de-accionistas": 3500,
  // Cambios a la sociedad
  "modificacion-de-escritura-social-cambio-general": 4500,
  "cambio-de-domicilio-o-direccion": 1200,
  "cambio-de-denominacion-o-razon-social": 1200,
  "ampliacion-o-cambio-de-objeto-social": 4500,
  // Registro Mercantil
  "obligaciones-anuales-ante-el-registro-mercantil": 4500,
  "autorizacion-y-registro-de-libros-corporativos": 4500,
  "reposicion-de-libros-extraviados": 3500,
  "certificaciones-y-constancias-registrales": 1000,
  "modificacion-de-patente-de-comercio": 2500,
  "reposicion-de-patente-de-comercio": 2500,
  "gestion-de-tramites-ante-registros": 1200,
  // Empresa individual y SAT
  "inscripcion-de-comerciante-individual-y-empresa": 1500,
  "modificacion-o-traspaso-de-empresa-mercantil": 2500,
  "cancelacion-de-empresa-o-comerciante-individual": 3500,
  "inscripcion-o-actualizacion-ante-sat-nit-rtu": 1500,
  "cambio-de-domicilio-fiscal": 1500,
  "habilitacion-de-libros-contables-en-la-sat": 850,
  // Reestructuración
  "fusion-escision-o-transformacion": R(10500),
  "disolucion-y-liquidacion": { cotizar: true },
  // Transaccional
  "carta-de-intencion-loi-o-term-sheet": 2500,
  "due-diligence-legal-revision-antes-de-comprar-o-invertir": R(8500),
  "contrato-de-compraventa-de-acciones-o-de-una-empresa": 3500,
  "estructura-de-inversion-para-emprendimientos": R(4500),
  "joint-venture-o-alianza-estrategica": 5000,
  "acompanamiento-legal-en-negociaciones": { porHora: true, cotizar: true },
  "diagnostico-legal-de-la-empresa": H,
  "consulta-legal-por-hora": H,
  // Contratos mercantiles
  "compraventa-mercantil": R(5500),
  "contrato-de-suministro": R(5500),
  "contrato-de-consignacion": R(5500),
  "contrato-de-distribucion": R(5500),
  "contrato-de-agencia-o-representacion-comercial": R(5500),
  "contrato-de-franquicia": R(5500),
  "contrato-de-transporte": R(5500),
  "contrato-de-deposito-mercantil-o-almacenaje": R(5500),
  "contrato-de-desarrollo-de-software-o-servicios-tecnologicos": R(5500),
  "terminos-y-condiciones-para-venta-en-linea": 2500,
  pagare: 2500,
  "letra-de-cambio": 2500,
  "acuerdo-de-confidencialidad": 2000,
  "contrato-de-participacion-cuentas-en-participacion": R(5000),
  "otro-contrato-mercantil": R(5000),
  // Contratos civiles
  "promesa-de-compraventa-de-inmueble": 3500,
  "compraventa-de-inmueble": 5500,
  "permuta-de-inmueble": R(5000),
  "contrato-de-opcion-de-compra": R(5000),
  "contrato-de-arrendamiento-local-oficina-o-vivienda": R(5000),
  "usufructo-uso-o-habitacion": R(5000),
  "constitucion-de-servidumbre": R(5000),
  "desmembracion-o-unificacion-de-finca": R(5000),
  "mandato-especial": 5500,
  "mandato-general-o-judicial-con-representacion": 5500,
  "revocatoria-de-mandato": 5500,
  "contrato-de-obra": 5500,
  "contrato-de-prestacion-de-servicios": 5500,
  testamento: 5500,
  donacion: 5500,
  "capitulaciones-matrimoniales": 3500,
  "transaccion-o-finiquito": 3500,
  "finiquito-laboral": 3500,
};

/** Precio de un servicio que no es litigio: el detallado o el general. */
export function precioDe(slug: string): Exclude<Precio, number> {
  const p = PRECIOS[slug] ?? PRECIO_GENERAL;
  return typeof p === "number" ? { q: p } : p;
}

export const NOTA_RESTRICCIONES =
  "Aplican restricciones: el precio cubre un caso estándar. Si el tuyo es más complejo, el abogado te lo dice antes de empezar.";
export const NOTA_HORA = `Precio por hora (US$ 100). El abogado te dice cuántas horas estima antes de empezar.`;
