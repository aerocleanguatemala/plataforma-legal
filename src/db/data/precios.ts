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
      /** Nota corta que ve el cliente junto al precio. */
      nota?: string;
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
  "consulta-y-reserva-de-nombre-de-empresa-o-sociedad": { q: 600, nota: "Si constituyes tu sociedad con nosotros, la consulta y reserva del nombre ya va incluida." },
  // Asambleas y actas
  "acta-de-asamblea-de-accionistas": 1500,
  "resoluciones-del-organo-de-administracion": 1500,
  "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": 1500,
  "certificacion-de-punto-de-acta": { cotizar: true, nota: "Precio por confirmar." },
  // Representantes y nombramientos
  "nombramiento-o-remocion-de-representante-legal": 2500,
  "inscripcion-de-auxiliar-de-comercio-gerente-factor-agente": 2500,
  // Acciones, capital y socios
  "transmision-de-acciones": 2500,
  "emision-de-titulos-de-acciones": 2500,
  "aumento-de-capital": 4500,
  "aportacion-de-bienes-a-una-sociedad": 6000,
  "reduccion-de-capital": 6000,
  "acuerdo-de-accionistas": R(6500), // Pablo, 17 dic 2026
  "actualizacion-de-datos-de-accionistas": 2000, // Pablo, 17 dic 2026: Q 2,000 + IVA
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

/**
 * Ajuste del 13 dic (noche): el fundador pidió precios rentables pero atractivos.
 * Criterio: horas de abogado estimadas × Q 775 (su hora), redondeado. Los trámites simples bajan para
 * atraer volumen; los que llevan escritura, registro o negociación quedan arriba. PROPUESTA por validar.
 */
const AJUSTES: Record<string, Precio> = {
  // Corporativo
  "inscripcion-de-sucursal-de-sociedad-extranjera": R(9500),
  "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": 3500,
  "cambio-de-denominacion-o-razon-social": 4500,
  // Transaccional
  "contrato-de-compraventa-de-acciones-o-de-una-empresa": R(6500),
  "joint-venture-o-alianza-estrategica": R(8500),
  // Contratos civiles de mucho volumen
  "contrato-de-arrendamiento-local-oficina-o-vivienda": R(3500),
  "contrato-de-prestacion-de-servicios": 3500,
  "mandato-especial": 2500,
  "mandato-general-o-judicial-con-representacion": 3500,
  "revocatoria-de-mandato": 1500,
  testamento: 3500,
  donacion: 4500,
  "compraventa-de-vehiculo": 1200,
  "comodato-prestamo-de-uso-de-un-bien": 2000,
  "cesion-de-derechos-hereditarios-posesorios-o-litigiosos": R(4500),
  "revision-de-un-contrato-existente": 1500,
  // Laboral
  "contrato-individual-de-trabajo": 1200,
  "reglamento-interior-de-trabajo": R(7500),
  "acta-administrativa-laboral-llamada-de-atencion-o-sancion": 1000,
  "asesoria-en-terminacion-laboral-y-despidos": 1500,
  "inscripcion-patronal-en-el-igss": 1500,
  "finiquito-laboral": 1200,
  // Marcas y propiedad intelectual
  "busqueda-de-antecedentes-de-marca": 750,
  "registro-de-marca": 3500,
  "registro-de-nombre-comercial": 3500,
  "registro-de-senal-o-expresion-de-publicidad": 3500,
  "renovacion-de-marca": 2000,
  "oposicion-a-registro-de-marca-de-un-tercero": R(6000),
  "traspaso-o-licencia-de-uso-de-marca": 2500,
  "vigilancia-de-marca-monitoreo-anual": 2500,
  "marca-colectiva-de-certificacion-o-denominacion-de-origen": R(6000),
  "registro-de-derechos-de-autor-obras-y-software": 2500,
  "patentes-y-disenos-industriales": { cotizar: true },
  // Bancario
  "contrato-de-prestamo-o-mutuo-con-garantia": R(5500),
  "contrato-de-apertura-de-credito": R(6000),
  "contrato-de-hipoteca": 4500,
  "contrato-de-prenda": 3500,
  "contrato-de-fianza": 2500,
  "inscripcion-de-garantia-mobiliaria": 1200,
  "cancelacion-o-liberacion-de-hipoteca-o-prenda": 2000,
  "reconocimiento-de-deuda": 2500,
  "convenio-de-reestructuracion-de-deuda": R(4500),
  "cesion-de-creditos": 3500,
  "contrato-de-leasing-arrendamiento-financiero": R(6500),
  "contrato-de-factoraje": R(6000),
  "contrato-de-fideicomiso": { cotizar: true },
  "carta-de-credito-importacion-o-exportacion": R(3500),
  // Notarial
  "legalizacion-de-documentos-copias": 350,
  "legalizacion-de-firmas-y-actas-notariales-simples": 450,
  "acta-notarial-de-hechos-presencia-notificacion-o-sobrevivencia": 1200,
  "declaracion-jurada": 650,
  "protocolizacion-de-documentos-del-extranjero": 1500,
  "apostilla-de-documentos": 750,
};
Object.assign(PRECIOS, AJUSTES);

/** 13 dic (mañana): Pablo aprobó bajar estos para que sean más atractivos. */
const MERCANTIL = R(3500);
const AJUSTES_2: Record<string, Precio> = {
  "constitucion-de-sociedad-anonima": 4000,
  "constitucion-de-sociedad-de-responsabilidad-limitada": 4000,
  "constitucion-de-sociedad-emergente-o-de-emprendimiento": 4000,
  "mandato-especial": 1200,
  "registro-de-marca": { q: 2800, nota: "Por clase. Incluye la búsqueda de antecedentes de la marca." },
  "compraventa-mercantil": MERCANTIL,
  "contrato-de-suministro": MERCANTIL,
  "contrato-de-consignacion": MERCANTIL,
  "contrato-de-distribucion": MERCANTIL,
  "contrato-de-agencia-o-representacion-comercial": MERCANTIL,
  "contrato-de-franquicia": MERCANTIL,
  "contrato-de-transporte": MERCANTIL,
  "contrato-de-deposito-mercantil-o-almacenaje": MERCANTIL,
  "contrato-de-desarrollo-de-software-o-servicios-tecnologicos": MERCANTIL,
  "contrato-de-participacion-cuentas-en-participacion": MERCANTIL,
  "otro-contrato-mercantil": MERCANTIL,
};
Object.assign(PRECIOS, AJUSTES_2);

/**
 * 21 dic 2026: lista de precios que Pablo revisó en la hoja "Lista de precios ARCO" (columna "Precio final").
 * Tarifa fija solo para trámites y contratos comunes; lo complejo, por cotización. Manda sobre todo lo anterior.
 */
const COT: Precio = { cotizar: true };
const AJUSTES_3: Record<string, Precio> = {
  "constitucion-de-sociedad-anonima": 4000,
  "constitucion-de-sociedad-de-responsabilidad-limitada": 4000,
  "constitucion-de-sociedad-emergente-o-de-emprendimiento": 3500,
  "consulta-y-reserva-de-nombre-de-empresa-o-sociedad": { q: 350, nota: "Si constituyes tu sociedad con nosotros, la consulta y reserva del nombre ya va incluida." },
  "inscripcion-de-sucursal-de-sociedad-extranjera": R(8500), // Pablo, 21 dic: precio fijo
  "acta-de-asamblea-de-accionistas": 1400,
  "resoluciones-del-organo-de-administracion": 1400,
  "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": 1400,
  "nombramiento-o-remocion-de-representante-legal": 1400,
  "inscripcion-de-auxiliar-de-comercio-gerente-factor-agente": 1400,
  "transmision-de-acciones": 1800,
  "emision-de-titulos-de-acciones": 1200,
  "aumento-de-capital": 4000,
  "aportacion-de-bienes-a-una-sociedad": 4500, // Pablo, 21 dic: precio fijo
  "reduccion-de-capital": 5000, // Pablo, 21 dic: precio fijo
  "acuerdo-de-accionistas": COT,
  "actualizacion-de-datos-de-accionistas": 1000,
  "modificacion-de-escritura-social-cambio-general": 4000,
  "cambio-de-domicilio-o-direccion": 850,
  "cambio-de-denominacion-o-razon-social": 4500,
  "ampliacion-o-cambio-de-objeto-social": 4500,
  "obligaciones-anuales-ante-el-registro-mercantil": 2000,
  "autorizacion-y-registro-de-libros-corporativos": 1400,
  "reposicion-de-libros-extraviados": 1400,
  "certificaciones-y-constancias-registrales": 750,
  "modificacion-de-patente-de-comercio": 750,
  "reposicion-de-patente-de-comercio": 750,
  "gestion-de-tramites-ante-registros": 750,
  "inscripcion-de-comerciante-individual-y-empresa": 750,
  "modificacion-o-traspaso-de-empresa-mercantil": 1200,
  "cancelacion-de-empresa-o-comerciante-individual": 1200,
  "inscripcion-o-actualizacion-ante-sat-nit-rtu": 750,
  "cambio-de-domicilio-fiscal": 750,
  "habilitacion-de-libros-contables-en-la-sat": 750,
  "fusion-escision-o-transformacion": COT,
  "disolucion-y-liquidacion": COT,
  "carta-de-intencion-loi-o-term-sheet": 1800, // Pablo, 21 dic: precio fijo
  "due-diligence-legal-revision-antes-de-comprar-o-invertir": COT,
  "contrato-de-compraventa-de-acciones-o-de-una-empresa": COT,
  "estructura-de-inversion-para-emprendimientos": COT,
  "joint-venture-o-alianza-estrategica": COT,
  "acompanamiento-legal-en-negociaciones": COT,
  "diagnostico-legal-de-la-empresa": COT,
  "consulta-legal-por-hora": COT,
  "compraventa-mercantil": R(2500),
  "contrato-de-suministro": R(2500),
  "contrato-de-consignacion": R(2500),
  "contrato-de-distribucion": COT,
  "contrato-de-agencia-o-representacion-comercial": COT,
  "contrato-de-franquicia": COT,
  "contrato-de-transporte": COT,
  "contrato-de-deposito-mercantil-o-almacenaje": COT,
  "contrato-de-desarrollo-de-software-o-servicios-tecnologicos": COT,
  "terminos-y-condiciones-para-venta-en-linea": 3500,
  pagare: 1400,
  "letra-de-cambio": 1400,
  "acuerdo-de-confidencialidad": 1400,
  "contrato-de-participacion-cuentas-en-participacion": COT,
  "otro-contrato-mercantil": COT,
  "promesa-de-compraventa-de-inmueble": 3000,
  "compraventa-de-inmueble": 4500,
  "permuta-de-inmueble": R(4500),
  "contrato-de-opcion-de-compra": R(4500),
  "contrato-de-arrendamiento-local-oficina-o-vivienda": R(4000),
  "usufructo-uso-o-habitacion": R(4000),
  "constitucion-de-servidumbre": COT,
  "desmembracion-o-unificacion-de-finca": COT,
  "compraventa-de-vehiculo": 1500,
  "comodato-prestamo-de-uso-de-un-bien": 2000,
  "contrato-de-obra": 3000,
  "contrato-de-prestacion-de-servicios": 3000,
  "mandato-especial": 2000,
  "mandato-general-o-judicial-con-representacion": 2000,
  "revocatoria-de-mandato": 2000,
  testamento: 4500,
  donacion: 3000,
  "capitulaciones-matrimoniales": 2500,
  "transaccion-o-finiquito": 2000,
  "cesion-de-derechos-hereditarios-posesorios-o-litigiosos": COT,
  "otro-contrato-civil": COT,
  "revision-de-un-contrato-existente": 1500,
  "contrato-individual-de-trabajo": 1400,
  "reglamento-interior-de-trabajo": R(5000),
  "acta-administrativa-laboral-llamada-de-atencion-o-sancion": 1300,
  "finiquito-laboral": 1400,
  "asesoria-en-terminacion-laboral-y-despidos": COT,
  "inscripcion-patronal-en-el-igss": COT,
  "busqueda-de-antecedentes-de-marca": 500,
  "registro-de-marca": { q: 2800, nota: "Por clase. Incluye la búsqueda de antecedentes de la marca." },
  "registro-de-nombre-comercial": 3000,
  "registro-de-senal-o-expresion-de-publicidad": 3000,
  "renovacion-de-marca": 2500,
  "oposicion-a-registro-de-marca-de-un-tercero": R(6000), // Pablo, 21 dic: precio fijo
  "traspaso-o-licencia-de-uso-de-marca": 3000,
  "vigilancia-de-marca-monitoreo-anual": 2500,
  "marca-colectiva-de-certificacion-o-denominacion-de-origen": R(4500), // Pablo, 21 dic: precio fijo
  "registro-de-derechos-de-autor-obras-y-software": 2500,
  "contrato-de-licencia-o-cesion-de-derechos-de-autor-y-software": 3000,
  "patentes-y-disenos-industriales": COT,
  "contrato-de-prestamo-o-mutuo-con-garantia": R(3500),
  "contrato-de-apertura-de-credito": R(3500), // Pablo, 21 dic: precio fijo
  "contrato-de-hipoteca": 3500,
  "contrato-de-prenda": 3500,
  "contrato-de-fianza": 3500,
  "inscripcion-de-garantia-mobiliaria": 3500,
  "cancelacion-o-liberacion-de-hipoteca-o-prenda": 3500,
  "reconocimiento-de-deuda": 3500,
  "convenio-de-reestructuracion-de-deuda": R(3500), // Pablo, 21 dic: precio fijo
  "cesion-de-creditos": 3500,
  "contrato-de-leasing-arrendamiento-financiero": R(3500), // Pablo, 21 dic: precio fijo
  "contrato-de-factoraje": COT,
  "contrato-de-fideicomiso": COT,
  "carta-de-credito-importacion-o-exportacion": R(3500), // Pablo, 21 dic: precio fijo
  "legalizacion-de-documentos-copias": 350,
  "legalizacion-de-firmas-y-actas-notariales-simples": 350,
  "acta-notarial-de-hechos-presencia-notificacion-o-sobrevivencia": 1800,
  "declaracion-jurada": 1800,
  "protocolizacion-de-documentos-del-extranjero": 1800,
  "apostilla-de-documentos": 1800,
  "certificacion-de-punto-de-acta": 1300,
  // Servicios nuevos (21 dic): precios de la hoja de Pablo.
  "cumplimiento-del-decreto-15-2026-administradores-gerentes-y-beneficiario-final": 2500,
  "constitucion-de-asociacion-civil-ong-o-fundacion": R(4500),
  "inscripcion-como-proveedor-del-estado-rgae": 4500,
  "registro-sanitario-o-licencia-sanitaria-mspas": COT,
  "queja-ante-diaco-defensa-del-consumidor": 1800,
  "titulacion-supletoria": COT,
  "regimen-de-propiedad-horizontal-condominios-y-edificios": COT,
  "proceso-sucesorio-extrajudicial-intestado-o-testamentario-ante-notario": COT,
  "divorcio-voluntario-mutuo-acuerdo": { q: 7500, restricciones: true, nota: "Precio desde: sube si hay hijos o bienes que repartir." },
  "pension-alimenticia-convenio-o-demanda": COT,
  "identificacion-de-persona-o-de-tercero-jurisdiccion-voluntaria-notarial": 2500,
  "rectificacion-de-partida-o-asiento-en-renap": 2500,
  "declaracion-de-union-de-hecho-ante-notario": 3500,
  "matrimonio-civil-ante-notario": 2500,
  "permiso-de-trabajo-para-extranjeros-mintrab-y-residencia-migracion": { q: 3500, nota: "Precio desde, por persona." },
  "autorizacion-notarial-para-salida-del-pais-de-menores": 1000,
};
Object.assign(PRECIOS, AJUSTES_3);

/** Precio de un servicio que no es litigio: el detallado o el general. */
export function precioDe(slug: string): Exclude<Precio, number> {
  const p = PRECIOS[slug] ?? PRECIO_GENERAL;
  return typeof p === "number" ? { q: p } : p;
}

export const NOTA_RESTRICCIONES =
  "Aplican restricciones: el precio cubre un caso estándar. Si el tuyo es más complejo, el abogado te lo dice antes de empezar.";
export const NOTA_HORA = `Precio por hora (US$ 100). El abogado te dice cuántas horas estima antes de empezar.`;
