import "server-only";
import { formatMoney } from "@/lib/quote/engine";
import type { Client, ServiceRequest } from "@/db/schema";
import { fechaCorta, fechaEnLetras, montoEnLetras } from "./letras";

/** Datos que se llenan solos al generar un documento desde una solicitud. */
export const AUTO_KEYS: Record<string, string> = {
  cliente_nombre: "Nombre del cliente (persona de contacto)",
  cliente_empresa: "Empresa o razón social del cliente",
  cliente_nit: "NIT del cliente",
  cliente_correo: "Correo del cliente",
  cliente_telefono: "Teléfono del cliente",
  contraparte: "Contraparte",
  descripcion: "Descripción del caso",
  monto: "Monto en disputa (Q)",
  monto_letras: "Monto en letras",
  referencia: "Referencia de la solicitud",
  servicio: "Nombre del servicio",
  abogado_nombre: "Abogado a cargo",
  fecha_hoy: "Fecha de hoy",
  fecha_hoy_letras: "Fecha de hoy en letras",
};

export function autoValues(opts: {
  r: ServiceRequest;
  client: Client | null;
  serviceName: string;
  lawyerName: string;
  now?: Date;
}): Record<string, string> {
  const { r, client } = opts;
  const now = opts.now ?? new Date();
  const a = r.answers;
  const montoQ = typeof a.monto === "number" ? a.monto : Number(a.monto);
  const hasMonto = Number.isFinite(montoQ) && montoQ > 0;
  const cents = hasMonto ? Math.round(montoQ * 100) : 0;
  return {
    cliente_nombre: r.contactName,
    cliente_empresa: r.companyName ?? (client?.kind === "empresa" ? client.name : ""),
    cliente_nit: client?.taxId ?? "",
    cliente_correo: r.contactEmail,
    cliente_telefono: r.contactPhone,
    contraparte: typeof a.contraparte === "string" ? a.contraparte : "",
    descripcion: typeof a.descripcion === "string" ? a.descripcion : "",
    monto: hasMonto ? formatMoney(cents, "GTQ") : "",
    monto_letras: hasMonto ? montoEnLetras(cents) : "",
    referencia: r.reference,
    servicio: opts.serviceName,
    abogado_nombre: opts.lawyerName,
    fecha_hoy: fechaCorta(now),
    fecha_hoy_letras: fechaEnLetras(now),
  };
}
