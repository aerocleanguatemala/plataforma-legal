/**
 * Nombre comercial de la plataforma (LegalFix, elegido por Pablo el 21 dic 2026; antes ARCO).
 * Es el único lugar donde se escribe: páginas, portal, panel, correos, verificación en dos pasos y marca de agua lo leen de aquí.
 */
export const BRAND = "LegalFix";

/**
 * Datos de contacto públicos. La oficina la dio Pablo el 27 dic 2026. PENDIENTE: la firma debe dar el correo y el número de WhatsApp.
 * Se configuran con NEXT_PUBLIC_CONTACT_EMAIL y NEXT_PUBLIC_CONTACT_WHATSAPP (solo dígitos, con código de país, p. ej. 50255551234).
 */
export const CONTACT = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  address: {
    street: "18 calle 24-69, zona 10",
    building: "Complejo Empresarial Zona Pradera, oficina 408",
    city: "Guatemala, Guatemala",
    map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Zona Pradera, 18 calle 24-69, zona 10, Guatemala"),
  },
  whatsapp: (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "").replace(/\D/g, "") || null,
};
