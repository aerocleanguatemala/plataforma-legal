/**
 * Cambios de nombre y servicios retirados del catálogo. scripts/servicios-nuevos.mts los aplica
 * antes de leer la hoja, para que las solicitudes existentes sigan apuntando al mismo servicio.
 */

/** slug anterior → nombre nuevo (el slug nuevo sale del nombre). */
export const RENAMED_SERVICES: Record<string, string> = {
  "compraventa-mercantil-o-suministro": "Compraventa mercantil",
  "patente-de-comercio-gestion-separada": "Modificación de patente de comercio",
  "arrendamiento-comercial": "Contrato de arrendamiento (local, oficina o vivienda)",
  "litigio-laboral-defensa-del-empleador": "Litigio laboral (para empresas y empleadores)",
  "amparo-e-inconstitucionalidad": "Litigio constitucional (amparo e inconstitucionalidad)",
  "defensa-penal-de-empresas-y-directivos": "Litigio penal (delitos económicos)",
  "defensa-ante-la-sat-ajustes-multas-y-cobros": "Litigio fiscal (SAT y aduanas)",
  "defensa-ante-instituciones-de-gobierno-sanciones-y-resoluciones": "Litigio administrativo (gobierno, ministerios y municipalidades)",
};

/**
 * Servicios que se juntaron en uno más amplio (13 dic, pedido del fundador: litigio por ramas amplias)
 * o que estaban repetidos. Se desactivan, no se borran: las solicitudes viejas los conservan.
 */
export const RETIRED_SERVICES: string[] = [
  "recurso-de-casacion-civil",
  "denuncia-o-querella-por-delitos-contra-la-empresa-estafa-apropiacion-falsedad",
  "recurso-de-revocatoria",
  "recurso-de-reposicion",
  "contencioso-administrativo",
  "recurso-de-casacion-en-lo-contencioso-administrativo",
  "certificacion-o-constancia-de-una-empresa-o-sociedad",
];
