/**
 * Servicios publicados con "Cotizar" en vez de precio (Pablo, 23 dic). El abogado contacta primero al cliente y le
 * confirma precio, requisitos, plazo y costos oficiales: la ficha no los presenta como definitivos.
 */
export const SERVICIOS_COTIZAR: string[] = [
  "cumplimiento-del-decreto-15-2026-administradores-gerentes-y-beneficiario-final",
  "constitucion-de-asociacion-civil-ong-o-fundacion",
  "inscripcion-como-proveedor-del-estado-rgae",
  "registro-sanitario-o-licencia-sanitaria-mspas",
  "queja-ante-diaco-defensa-del-consumidor",
  "titulacion-supletoria",
  "regimen-de-propiedad-horizontal-condominios-y-edificios",
  "proceso-sucesorio-extrajudicial-intestado-o-testamentario-ante-notario",
  "divorcio-voluntario-mutuo-acuerdo",
  "pension-alimenticia-convenio-o-demanda",
  "identificacion-de-persona-o-de-tercero-jurisdiccion-voluntaria-notarial",
  "rectificacion-de-partida-o-asiento-en-renap",
  "declaracion-de-union-de-hecho-ante-notario",
  "matrimonio-civil-ante-notario",
  "permiso-de-trabajo-para-extranjeros-mintrab-y-residencia-migracion",
  "autorizacion-notarial-para-salida-del-pais-de-menores",
];

export const seCotiza = (slug: string) => SERVICIOS_COTIZAR.includes(slug);
