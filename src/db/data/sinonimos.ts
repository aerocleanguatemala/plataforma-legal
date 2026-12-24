/**
 * Palabras de la calle → palabras del catálogo, para el buscador. Se comparan sin tildes y por el
 * inicio de la palabra: "alquil" cubre alquiler, alquilar y alquilo.
 * Solo ayudan a encontrar servicios que ya existen; no describen ni prometen nada al cliente.
 */
export const SINONIMOS: { dice: string[]; busca: string[] }[] = [
  // Empresa y sociedades
  { dice: ["negocio", "emprend", "compania"], busca: ["sociedad", "empresa", "comerciante"] },
  { dice: ["abrir", "crear", "formar", "fundar"], busca: ["constitucion"] },
  { dice: ["sa"], busca: ["anonima"] },
  { dice: ["srl", "limitada"], busca: ["responsabilidad"] },
  { dice: ["constitui"], busca: ["constitucion"] },
  { dice: ["socio"], busca: ["accionistas", "acciones", "societarias"] },
  { dice: ["gerente", "representante", "administrador"], busca: ["nombramiento", "representante", "auxiliar"] },
  { dice: ["junta", "reunion"], busca: ["asamblea"] },
  { dice: ["cerrar", "cierre"], busca: ["disolucion", "liquidacion", "cancelacion"] },
  { dice: ["mudar", "mudanza", "traslad"], busca: ["domicilio", "direccion"] },
  { dice: ["nit", "rtu", "tributar"], busca: ["sat"] },
  { dice: ["inversion", "invertir", "inversor"], busca: ["inversion", "diligence", "intencion"] },
  // Contratos y bienes
  { dice: ["alquil", "rent", "inquilin", "arrend"], busca: ["arrendamiento", "inquilino"] },
  { dice: ["desaloj", "desahuci"], busca: ["desocupacion"] },
  // "casas" y no "casa", para que "casarme" lleve a matrimonio.
  { dice: ["casas", "terreno", "apartamento", "finca", "lote", "propiedad", "local", "oficina"], busca: ["inmueble"] },
  { dice: ["vend", "venta", "compr"], busca: ["compraventa"] },
  { dice: ["carro", "auto", "moto", "camion"], busca: ["vehiculo"] },
  { dice: ["construc", "construir", "remodel", "albanil"], busca: ["obra"] },
  { dice: ["escritura", "posesion", "titular"], busca: ["titulacion", "supletoria"] },
  { dice: ["edificio", "condomini"], busca: ["horizontal"] },
  { dice: ["nda", "secreto", "confidencial"], busca: ["confidencialidad"] },
  { dice: ["proveedor"], busca: ["suministro", "servicios", "distribucion"] },
  { dice: ["freelance", "honorario", "consultor"], busca: ["prestacion"] },
  { dice: ["bodega"], busca: ["almacenaje", "deposito"] },
  { dice: ["web", "pagina", "app", "tienda", "internet"], busca: ["linea", "software"] },
  // Poderes y notariado
  { dice: ["poder", "apoderad"], busca: ["mandato"] },
  { dice: ["autentic", "firma", "legaliz"], busca: ["legalizacion"] },
  { dice: ["extranjer", "exterior"], busca: ["apostilla", "extranjero", "extranjera"] },
  { dice: ["herencia", "heredar", "heredero"], busca: ["testamento", "sucesorio", "hereditarios", "herencias"] },
  { dice: ["fallec", "murio", "difunto", "intestad"], busca: ["sucesorio", "testamento"] },
  { dice: ["viaj"], busca: ["salida", "menores"] },
  { dice: ["pasaporte", "visa", "migra", "residen"], busca: ["residencia"] },
  { dice: ["partida", "dpi"], busca: ["renap", "identificacion"] },
  { dice: ["casar", "matrimonio", "boda"], busca: ["matrimonio", "matrimoniales"] },
  { dice: ["divorci", "separar", "separacion"], busca: ["divorcio"] },
  { dice: ["manutencion", "alimentos"], busca: ["pension"] },
  { dice: ["pareja", "conviv"], busca: ["union"] },
  { dice: ["regalar"], busca: ["donacion"] },
  // Deudas y crédito
  { dice: ["debe", "deuda", "cobr", "moros"], busca: ["cobro", "deuda"] },
  { dice: ["prest"], busca: ["prestamo", "mutuo"] },
  { dice: ["fiador", "aval"], busca: ["fianza"] },
  // Laboral
  { dice: ["emplead", "trabajador", "planilla"], busca: ["trabajo"] },
  { dice: ["contratar"], busca: ["trabajo", "prestacion"] },
  { dice: ["despid", "despedi", "liquidar", "prestaciones", "renunci"], busca: ["despidos"] },
  { dice: ["seguro"], busca: ["igss"] },
  // Estado y permisos
  { dice: ["guatecompras", "licita", "guatecompra"], busca: ["rgae", "proveedor"] },
  { dice: ["salud", "restaurante", "alimento", "medicamento", "cosmetic"], busca: ["sanitario", "sanitaria"] },
  { dice: ["reclam", "consumidor", "defectuos", "garantia"], busca: ["diaco"] },
  { dice: ["caridad", "beneficencia"], busca: ["ong"] },
  // Marcas
  { dice: ["logo", "slogan", "eslogan"], busca: ["marca", "publicidad"] },
  { dice: ["copyright", "libro", "musica"], busca: ["autor"] },
  { dice: ["invento", "invencion"], busca: ["patentes"] },
  // Conflictos
  { dice: ["demand", "juicio", "pleito", "problema", "conflicto"], busca: ["litigio", "caso"] },
  { dice: ["estaf", "fraude", "robo", "robaron", "delito"], busca: ["penal"] },
  { dice: ["multa", "sancion"], busca: ["fiscal", "administrativo"] },
  { dice: ["impuesto"], busca: ["fiscal", "sat"] },
  { dice: ["amparo"], busca: ["constitucional"] },
  { dice: ["abogado", "asesor", "consulta", "duda", "pregunta"], busca: ["consulta", "asesoria"] },
];
