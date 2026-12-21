import { onlinePayments } from "@/lib/payments/providers";
import { BRAND } from "@/lib/brand";
import { siteUrl } from "@/lib/site-url";
/**
 * Textos de los avisos. Principio: el correo no lleva detalles del caso (puede reenviarse o leerse en un
 * dispositivo compartido). Solo dice que hay novedades, la referencia y el enlace para verlas con sesión iniciada.
 */
export type Email = { subject: string; text: string; html: string };

export const appUrl = () => siteUrl();

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Arma texto plano y HTML sencillo a partir de párrafos y un botón. */
export function compose(subject: string, greeting: string, paragraphs: string[], cta?: { label: string; path: string }): Email {
  const url = cta ? `${appUrl()}${cta.path}` : null;
  const footer = `${BRAND} · Este es un aviso automático; no respondas a este correo.`;
  const text = [greeting, "", ...paragraphs.flatMap((p) => [p, ""]), ...(url ? [`${cta!.label}: ${url}`, ""] : []), "—", footer].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f6f7f9;font-family:Arial,Helvetica,sans-serif;color:#111827">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;border:1px solid #e5e7eb">
<tr><td style="padding:28px 32px">
<p style="margin:0 0 20px;font-weight:bold;font-size:16px">${esc(BRAND)}</p>
<p style="margin:0 0 16px;font-size:15px">${esc(greeting)}</p>
${paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.5">${esc(p)}</p>`).join("\n")}
${url ? `<p style="margin:24px 0"><a href="${esc(url)}" style="background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">${esc(cta!.label)}</a></p>` : ""}
</td></tr></table>
<p style="font-size:12px;color:#6b7280;margin:16px 0 0">${esc(footer)}</p>
</td></tr></table></body></html>`;
  return { subject, text, html };
}

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("es-GT", { style: "currency", currency, minimumFractionDigits: 2 }).format(cents / 100);

/** Textos de la cancelación de un plan, iguales en el portal y en el correo. */
export function cancelacionTextos(p: { endsAt: string; review: boolean; extras?: string[]; pendientes: number; anual: boolean; matters: string[] }) {
  const out: string[] = [];
  if (p.anual) out.push(`Tu plan está pagado por año: sigue activo hasta el ${p.endsAt} y no se renueva. El pago anual no tiene devolución.`);
  else if (p.pendientes > 0)
    out.push(
      `Tu plan termina el ${p.endsAt}. Cancelar requiere un aviso de por lo menos 2 meses (y en Arranque, cumplir 3 meses), así que hasta esa fecha se siguen cobrando las mensualidades: ${p.pendientes === 1 ? "falta 1 cobro" : `faltan ${p.pendientes} cobros`}. Después no se te cobra nada más.`,
    );
  else out.push(`Tu plan termina el ${p.endsAt}. Después no se te cobra nada más.`);
  if (p.review)
    out.push("Como tu plan incluye un litigio que ya trabajamos y no han pasado 12 meses, la firma revisará tu caso y te dirá por escrito cuánto queda por pagar, según los Términos. Mientras tanto, tu mensualidad se sigue cobrando.");
  if (p.extras?.length)
    out.push(
      `Ya usaste estos servicios anuales del plan: ${p.extras.join("; ")}. Como cancelas antes de 12 meses, según los Términos se pagan a precio normal. La firma te dirá el monto por escrito; no se cobra nada sin que lo sepas antes.`,
    );
  if (p.matters.length)
    out.push(
      `Al terminar tu plan el ${p.endsAt}, la firma ya no atenderá estos asuntos: ${p.matters.join("; ")}. Debes nombrar a otro abogado antes de esa fecha. Hasta entonces seguimos cuidando tus plazos. Te entregaremos tu expediente y, si hay un juicio en curso, avisaremos al tribunal.`,
    );
  return out;
}

const hola = (name: string) => `Hola, ${name.split(" ")[0]}:`;

export const templates = {
  solicitudRecibida: (p: { name: string; reference: string; serviceName: string; hasAccount: boolean }) =>
    compose(
      `Recibimos tu solicitud ${p.reference}`,
      hola(p.name),
      [
        `Recibimos tu solicitud de "${p.serviceName}". Un abogado la revisará y te contactará en menos de 24 horas. No pagas nada hasta que el abogado confirme tu caso.`,
        p.hasAccount ? "Puedes ver el avance y subir documentos en tu portal." : `Te contactaremos por correo o teléfono. Guarda tu referencia: ${p.reference}.`,
      ],
      p.hasAccount ? { label: "Ver mi solicitud", path: `/portal/solicitudes/${p.reference}` } : undefined,
    ),
  nuevaSolicitudFirma: (p: { reference: string; serviceName: string; litigation: boolean }) =>
    compose(
      `Nueva solicitud ${p.reference}: ${p.serviceName}`,
      "Hola:",
      [`Entró una nueva solicitud de "${p.serviceName}".`, ...(p.litigation ? ["Es de litigio: recuerda hacer la revisión de conflictos antes de avanzar."] : [])],
      { label: "Abrir en el panel", path: `/admin/solicitudes/${p.reference}` },
    ),
  novedad: (p: { name: string; reference: string; what: string }) =>
    compose(`Novedades en tu solicitud ${p.reference}`, hola(p.name), [`${p.what} Entra a tu portal para verlo.`], {
      label: "Ver mi solicitud",
      path: `/portal/solicitudes/${p.reference}`,
    }),
  asignada: (p: { name: string; reference: string; serviceName: string }) =>
    compose(`Te asignaron la solicitud ${p.reference}`, hola(p.name), [`Quedaste a cargo de "${p.serviceName}".`], {
      label: "Abrir en el panel",
      path: `/admin/solicitudes/${p.reference}`,
    }),
  planPedido: (p: { planName: string; clientName: string; clientId: string }) =>
    compose(`Plan ${p.planName} pedido por ${p.clientName}`, "Hola:", ["Un cliente pidió un plan. Acuerda el cobro y actívalo desde su ficha."], {
      label: "Abrir ficha del cliente",
      path: `/admin/clientes/${p.clientId}#suscripcion`,
    }),
  planCancelacion: (p: { name: string; planName: string; endsAt: string; review: boolean; extras: string[]; pendientes: number; anual: boolean; matters: string[] }) =>
    compose(
      `Recibimos tu solicitud para cancelar el plan ${p.planName}`,
      hola(p.name),
      [
        ...cancelacionTextos(p),
        "Si cambias de opinión antes de esa fecha, puedes mantener tu plan desde tu portal.",
      ],
      { label: "Ver mi plan", path: "/portal/plan" },
    ),
  planCancelacionFirma: (p: { planName: string; clientName: string; clientId: string; endsAt: string; review: boolean; extras: string[]; pendientes: number; anual: boolean; matters: string[]; chargesStopped: boolean }) =>
    compose(
      `${p.clientName} pidió cancelar su plan ${p.planName}`,
      "Hola:",
      [
        `El plan termina el ${p.endsAt}${p.anual ? " (pagado por año, sin devolución)" : p.pendientes > 0 ? `; faltan ${p.pendientes} mensualidades por cobrar (aviso de 2 meses)` : ""}.`,
        ...(p.review ? ["Tiene litigio trabajado antes de los 12 meses. Revisa el caso y dile por escrito al cliente el monto que queda, según la sección 9 de los Términos."] : []),
        ...(p.extras.length ? [`Usó cupos anuales antes de 12 meses: ${p.extras.join("; ")}. Según los Términos se pagan a precio normal: dile por escrito al cliente el monto.`] : []),
        ...(p.matters.length ? [`Asuntos abiertos que la firma deja de atender en esa fecha (el cliente aceptó el aviso): ${p.matters.join("; ")}. Antes de esa fecha: avisar al tribunal y entregar el expediente. El sistema no cierra estos asuntos: quedan abiertos en el panel hasta que un abogado los cierre.`] : []),
        ...(p.chargesStopped ? [] : ["OJO: no se pudo programar el fin del cobro en la pasarela. Hazlo a mano en Recurrente."]),
      ],
      { label: "Abrir ficha del cliente", path: `/admin/clientes/${p.clientId}#suscripcion` },
    ),
  planSigueFirma: (p: { clientName: string; clientId: string }) =>
    compose(`${p.clientName} decidió mantener su plan`, "Hola:", ["El cliente retiró su solicitud de cancelación. El plan sigue y los cobros continúan."], {
      label: "Abrir ficha del cliente",
      path: `/admin/clientes/${p.clientId}#suscripcion`,
    }),
  planActivado: (p: { name: string; planName: string }) =>
    compose(`Tu plan ${p.planName} está activo`, hola(p.name), [`Tu plan ${p.planName} ya está activo. En tu portal ves los servicios incluidos y tu saldo del mes.`], {
      label: "Ver mi plan",
      path: "/portal/plan",
    }),
  pagoRecibido: (p: { name: string; what: string; amount: number; currency: string; reference?: string }) =>
    compose(
      p.reference ? `Recibimos tu pago de la solicitud ${p.reference}` : "Recibimos tu pago",
      hola(p.name),
      [`Recibimos tu pago de ${money(p.amount, p.currency)}. Gracias.`, p.reference ? "Tu abogado empieza a trabajar. Verás el avance en tu portal." : "Tu plan quedó activo."],
      p.reference ? { label: "Ver mi solicitud", path: `/portal/solicitudes/${p.reference}` } : { label: "Ver mi plan", path: "/portal/plan" },
    ),
  pagoRecibidoFirma: (p: { what: string; amount: number; currency: string; reference?: string }) =>
    compose(
      p.reference ? `Pago recibido: ${p.reference}` : `Pago recibido: ${p.what}`,
      "Hola:",
      [`Se recibió un pago de ${money(p.amount, p.currency)} por "${p.what}".`],
      p.reference ? { label: "Abrir en el panel", path: `/admin/solicitudes/${p.reference}` } : { label: "Ver pagos", path: "/admin/pagos" },
    ),
  cobroPendiente: (p: { name: string; reference: string; amount: number; currency: string }) =>
    compose(`Pago pendiente de tu solicitud ${p.reference}`, hola(p.name), [
      onlinePayments()
        ? `Tu propuesta está lista. Para empezar, paga ${money(p.amount, p.currency)} con tarjeta.`
        : `Tu propuesta está lista. Para empezar, paga ${money(p.amount, p.currency)} por transferencia o depósito.`,
    ], {
      label: onlinePayments() ? "Pagar con tarjeta" : "Ver cómo pagar",
      path: `/pagar/${p.reference}`,
    }),
  agenda: (p: { name: string; overdue: number; upcoming: { when: string; title: string; reference: string }[] }) =>
    compose(
      p.overdue ? `Agenda: ${p.overdue} vencido(s) y ${p.upcoming.length} próximo(s)` : `Agenda: ${p.upcoming.length} fecha(s) en los próximos 2 días`,
      hola(p.name),
      [
        ...(p.overdue ? [`Tienes ${p.overdue} plazo(s) o audiencia(s) vencidos sin marcar como cumplidos.`] : []),
        ...p.upcoming.map((u) => `${u.when} · ${u.title} (${u.reference})`),
      ],
      { label: "Abrir la agenda", path: "/admin/agenda?ver=mias" },
    ),
  /** El enlace lleva un token secreto: se guarda una copia sin él en la bandeja (ver sendPrivate). */
  recuperar: (p: { name: string; token: string }) =>
    compose(
      "Restablece tu contraseña",
      hola(p.name),
      [
        "Pediste restablecer tu contraseña. El enlace vence en 1 hora y solo funciona una vez.",
        "Si no fuiste tú, ignora este correo: tu contraseña sigue igual.",
      ],
      { label: "Elegir una contraseña nueva", path: `/restablecer?token=${encodeURIComponent(p.token)}` },
    ),
  requisitosRecibidos: (p: { reference: string; serviceName: string; wantsCall: boolean; unsure: number }) =>
    compose(
      `Requisitos completos: ${p.reference}`,
      "Hola:",
      [
        `El cliente envió los requisitos de "${p.serviceName}".`,
        ...(p.wantsCall ? ["Pidió que un abogado lo llame antes de seguir."] : []),
        ...(p.unsure ? [`Marcó "No sé" en ${p.unsure} dato(s): conviene llamarlo.`] : []),
      ],
      { label: "Abrir en el panel", path: `/admin/solicitudes/${p.reference}#requisitos` },
    ),

  llamadaPedida: (p: { reference: string; serviceName: string }) =>
    compose(
      `Cliente pide llamada: ${p.reference}`,
      "Hola:",
      [`Un cliente de "${p.serviceName}" pidió que un abogado lo llame para ayudarle con sus requisitos.`],
      { label: "Abrir en el panel", path: `/admin/solicitudes/${p.reference}#requisitos` },
    ),

  firmaPropuesta: (p: { reference: string }) =>
    compose(
      `Cliente propuso fechas de firma: ${p.reference}`,
      "Hola:",
      ["El cliente eligió cuándo y dónde le queda bien firmar. Confirma la fecha en el panel para que le llegue el aviso."],
      { label: "Abrir en el panel", path: `/admin/solicitudes/${p.reference}#fases` },
    ),

  contactoFirma: (p: { topic: string }) =>
    compose(
      p.topic === "plan_medida" ? "Nuevo pedido de plan a la medida" : "Nuevo mensaje de contacto",
      "Hola:",
      [p.topic === "plan_medida" ? "Una empresa pidió un plan hecho a la medida." : "Alguien escribió desde la página de contacto.", "Los datos están en el panel (no se copian al correo)."],
      { label: "Ver mensajes", path: "/admin/mensajes" },
    ),
};
