/** Nombre comercial de la plataforma (decidido por Pablo, 8 dic 2026). */
export const BRAND = "ARCO";
/** Inicial que se usa como logo provisional mientras no exista el logo definitivo. */
export const BRAND_MARK = "A";

/**
 * Datos de contacto públicos. PENDIENTE: la firma debe dar el correo y el número de WhatsApp.
 * Se configuran con NEXT_PUBLIC_CONTACT_EMAIL y NEXT_PUBLIC_CONTACT_WHATSAPP (solo dígitos, con código de país, p. ej. 50255551234).
 */
export const CONTACT = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  whatsapp: (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "").replace(/\D/g, "") || null,
};
