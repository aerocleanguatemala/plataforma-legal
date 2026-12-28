# LegalFix — Plataforma de servicios legales

Plataforma para cotizar, solicitar y dar seguimiento a servicios legales (Guatemala primero, preparada para LatAm).

## Entrega 1 (actual)
- Catálogo público de servicios por categoría.
- Motor de cotización configurable por datos: precio fijo, variable por criterios o personalizado.
  Separa honorarios, tasas, gastos notariales, impuestos del documento y costos de terceros, y calcula IVA solo sobre líneas gravadas.
- Formulario de solicitud: el servidor recalcula el precio y guarda una copia de la cotización y de la configuración vigente.
- Página de confirmación con código de seguimiento (sin datos personales).
- Panel interno `/admin` (acceso provisional con usuario y contraseña) para ver solicitudes y cambiar su estado, con bitácora de auditoría.

**Todos los servicios y precios cargados son de ejemplo** (`is_draft = true`) hasta que el fundador los valide.

## Entrega 2
- Catálogo en dos niveles: rubro y área (p. ej. Litigio > Laboral), cargado desde `src/db/data/catalogo-propuesto.tsv` (75 servicios).
- Entrada por problema en lenguaje del cliente (`/necesito/...`): 8 situaciones como "Me deben dinero".
- "Precio por confirmar": mientras un servicio no tenga precio aprobado, el cliente puede solicitarlo pero no ve montos.
- Editor de servicios y precios en `/admin/servicios`: contenido, rubro/área, líneas de precio (con IVA solo en las gravadas), vista previa del precio, visibilidad y borrador. Cada cambio queda en una bitácora con el precio antes y después.
- Todo asunto de litigio pide la contraparte para verificar conflicto de interés.

## Entrega 3
- Cuentas de cliente con correo y contraseña (Better Auth): registro, ingreso, cierre de sesión. Contraseña mínima de 10 caracteres y límite de intentos.
- Portal del cliente (`/portal`): sus solicitudes, estado, cotización (solo si el precio está confirmado) e historial.
- Documentos por solicitud: PDF, Word, JPG o PNG hasta 10 MB. El tipo se verifica por contenido, se guardan fuera de `/public` con su huella SHA-256 y solo los descargan el dueño y la firma.
- Las solicitudes hechas con sesión iniciada quedan ligadas a la cuenta.
- Pendiente: verificación de correo y recuperación de contraseña (requieren proveedor de correo), doble factor y cuentas individuales para abogados en lugar del acceso provisional del panel.

## Entrega 4: panel de la firma
- Cuentas de la firma con roles: **administrador** (solicitudes, servicios, precios y equipo) y **abogado** (solicitudes). Reemplaza la contraseña compartida del panel.
- Verificación en dos pasos (app autenticadora + 8 códigos de respaldo) obligatoria para entrar al panel.
- Primer administrador: crear la cuenta en `/registro` y luego `npm run crear-admin -- correo@ejemplo.com`. Después se gestiona el equipo en `/admin/equipo`.
- Ficha de cada solicitud (`/admin/solicitudes/REF`): estado con mensaje opcional al cliente, abogado a cargo, notas internas o mensajes al portal, historial y documentos.
- Revisión de conflictos de interés en litigio: busca cliente y contrapartes en todos los asuntos (ignora tildes y forma societaria), marca coincidencias del lado contrario y guarda la conclusión del abogado.
- Regla validada por la firma: un asunto de litigio no avanza a propuesta, aceptado, en proceso ni completado sin revisión "sin conflicto".

## Entrega 5: clientes y métricas
- CRM (`/admin/clientes`): cada solicitud se asocia sola a un cliente. Con empresa, por nombre normalizado ("Atlas, S.A." = "ATLAS SOCIEDAD ANÓNIMA") y la persona queda como contacto; sin empresa, por el correo de la persona.
- Ficha de cliente: asuntos, contactos, NIT, notas internas, valor aceptado. Los administradores pueden unir clientes duplicados (queda en bitácora).
- Para datos anteriores: `npm run vincular-clientes` (una vez, después de migrar).
- Métricas (`/admin/metricas`, solo administradores): solicitudes y variación, tasa de aceptación, mediana de primera respuesta, valor aceptado y en cartera, pendientes (sin asignar, +48 h sin respuesta, litigios sin revisión de conflictos), por semana, estado, rubro y servicio.

## Entrega 6: documentos automáticos
- Plantillas (`/admin/plantillas`, solo administradores): texto con `{{clave}}`, bloques `{{#si clave}}…{{/si}}`, títulos `#`/`##` y `**negrita**`. Vista previa en vivo y aviso de errores de sintaxis. Cada cambio de texto sube la versión y queda en bitácora.
- Estado de la plantilla: **borrador** (el Word sale con "BORRADOR – plantilla no validada" en cada página) o **validada** por la firma.
- Generar desde una solicitud (`/admin/solicitudes/REF/generar`, abogados y administradores): los datos del cliente, contraparte, monto (y en letras), fecha (y en letras), servicio y abogado se llenan solos y se pueden corregir; si falta un dato, pide llenarlo o confirmar que se genere con espacios.
- El Word (.docx editable, carta, Times New Roman 12) se guarda en la solicitud **oculto para el cliente**. La firma decide cuándo compartirlo y puede volver a ocultarlo; todo queda en el historial.
- Plantilla de ejemplo (texto ilustrativo, no validado): `npm run plantillas-ejemplo`.
- Pendiente de validar por la firma: formato de montos y fechas en letras, y el texto de toda plantilla antes de marcarla como validada.

## Entrega 7: suscripciones
- Planes (`/admin/planes`, solo administradores): mensualidad sin IVA (vacía = precio por confirmar), beneficios y **créditos por tipo de servicio** (p. ej. 2 contratos sencillos al mes; vacío = sin límite), cada crédito con la lista de servicios que cubre.
- Página pública `/planes`. El cliente pide un plan desde su cuenta (`/planes/<plan>`); queda **solicitada** hasta que la firma acuerda el cobro y lo **activa** desde la ficha del cliente. También se puede pausar, reanudar o cancelar (bitácora).
- Periodos mensuales desde la fecha de activación (hora de Guatemala); los créditos no se acumulan.
- En cada solicitud de un cliente con plan activo, el abogado la **cubre con el plan** si el servicio está incluido y hay saldo (el servidor bloquea pasarse del saldo), o devuelve el crédito si fue un error. El cliente ve su saldo en `/portal/plan`.
- Métricas: suscripciones activas, ingreso mensual de planes con precio y planes pedidos por activar.
- El cobro de la mensualidad se registra fuera de la plataforma hasta integrar una pasarela de pago.
- Planes de ejemplo (borrador, sin precio): `npm run planes-ejemplo`.

## Entrega 8: expedientes y agenda
- En cada solicitud: número de expediente, juzgado u órgano (o registro), etapa y abogado de la contraparte (solo litigio). La etapa puede mostrarse al cliente.
- Audiencias, plazos y diligencias con fecha (y hora opcional, hora de Guatemala), lugar, responsable, notas internas; se marcan cumplidos, cancelados o se reabren. Las fechas las ingresa el abogado: **la plataforma no calcula plazos legales**.
- Agenda de la firma (`/admin/agenda`): vencidos sin cumplir, hoy, mañana, próximos 7 días y más adelante; filtro "a mi cargo".
- El cliente ve en su portal la etapa y las próximas fechas que la firma marcó visibles (sin notas internas).
- Métricas: plazos vencidos sin cumplir y fechas de los próximos 7 días.

## Entrega 9: avisos por correo
- Avisos al cliente (solo si tiene cuenta): solicitud recibida, cambio de estado, mensaje nuevo, documento compartido, plan activado. Sin cuenta recibe solo la confirmación con su referencia.
- Avisos a la firma: nueva solicitud (a los administradores; en litigio recuerda la revisión de conflictos), asignación (al abogado), plan pedido.
- Resumen diario de agenda por responsable (vencidos y próximas 48 h), una vez al día: `GET /api/cron/agenda` con `Authorization: Bearer $CRON_SECRET`.
- Los correos **no llevan detalles del caso**: solo referencia y enlace para verlo con sesión iniciada.
- Bandeja `/admin/correos` (administradores). Sin `EMAIL_PROVIDER` configurado, los avisos quedan ahí como "no enviado".
- Envío real con **Resend** (elegido por la firma): crear la cuenta, verificar el dominio de la marca (registros DNS) y configurar `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` y `EMAIL_FROM="Marca <avisos@dominio>"`.

## Entrega 14: catálogo por áreas
- `/servicios` muestra 9 cuadros con ícono (corporativo y societario, contratos civiles, contratos mercantiles, inmobiliario, bancario y financiero, notarial y general, marcas, litigio, administrativo y tributario). Cada uno abre `/areas/[slug]` con sus servicios agrupados.
- Rubros definidos en `src/db/data/rubros.ts`; la columna "rubro" del TSV debe coincidir. Litigio y administrativo cuentan como contenciosos (revisión de conflictos, aviso a la firma).
- 13 servicios nuevos (recursos administrativos y tributarios, casación civil y administrativa, legalización de documentos, declaración jurada, suministro, franquicia, transporte, otros contratos), con su formulario de requisitos.
- `scripts/servicios-nuevos.mts` (corre en `vercel-build`) reacomoda una base existente sin tocar precios ni textos.

## Entrega 14b: pago con tarjeta
- **Precio fijo confirmado:** el cliente (con cuenta) cotiza, llena **todos** sus datos y recién entonces paga con tarjeta (`/pagar/[referencia]`); la solicitud pasa a "Aceptada". Ver Entrega 15.
- **Precio por confirmar:** el abogado revisa, y desde la ficha (cuadro "Pago con tarjeta") envía el monto. La solicitud pasa a "Propuesta enviada" y el cliente recibe un correo y ve "Pagar con tarjeta" en su portal. En litigio y administrativo exige antes la revisión de conflictos "sin conflicto".
- **Planes:** si el plan tiene precio, al pedirlo se paga el primer mes (+ IVA) y se activa solo. El cobro mensual automático lo hace la pasarela.
- Panel `/admin/pagos` (administradores): lo cobrado en el mes, los cobros pendientes y el historial.
- **Primera versión pública: sin pago en línea.** `PAYMENT_PROVIDER` vacío = **transferencia**: el cliente ve el monto y los datos de la cuenta (`TRANSFER_INFO`), y un administrador registra el pago recibido en la ficha de la solicitud o, si es de un plan, en la ficha del cliente.
- Pasarela: `PAYMENT_PROVIDER=prueba` = **modo de prueba** (pantalla simulada, no cobra; 4242 4242 4242 4242 aprueba); se ignora en el sitio publicado. `PAYMENT_PROVIDER=recurrente` usa Recurrente: `RECURRENTE_SECRET_KEY` y `RECURRENTE_WEBHOOK_SECRET`; el aviso se configura en su panel apuntando a `/api/pagos/recurrente`. Antes de cobrar de verdad hay que probar en su entorno de pruebas (sobre todo el cobro mensual de planes, cuyos campos de cobro recurrente están por confirmar con su documentación).
- Otra pasarela (p. ej. la de un banco): implementar `PaymentProvider` en `src/lib/payments/providers.ts`.

## Entrega 15: de la solicitud a la entrega (fases, revisión de datos, 50 % y 50 %)
- **Orden:** cuenta → cotización → datos completos (el formulario no deja enviar con faltantes) → pago. Sin cuenta, el cotizador pide crearla.
- **Formas de pago:** todo de una vez (con tarjeta de crédito, cuotas 3/6/12/18/24 según el banco; en modo de prueba se simula) o **50 % de anticipo y 50 % contra entrega**. El saldo se cobra solo al empezar la fase "Entrega" (`payments.part` = total/anticipo/saldo).
- **Fases** (`src/lib/phases/templates.ts`, BORRADOR por validar): sociedad = datos y pago, revisión, redacción, firma, ingreso al Registro Mercantil, inscripción, entrega. Hay listas generales para registros, litigio y el resto. Se guardan por solicitud (`request_phases`).
- **Ficha del abogado:** "Datos completos" o "Pedir que complete datos" (el cliente ve la nota y reenvía), completar fase, avisar retraso, agendar firma (oficina, envío a firma o domicilio) y compartir comprobante (p. ej., constancia de ingreso del Registro).
- **Portal del cliente:** "¿En qué va mi trámite?" con fase actual, tiempos estimados, abogado a cargo, firma, comprobantes y avisos. Cada avance manda un correo sin detalles del caso.

## Entrega 16: catálogo reordenado y "Resolución de conflictos"
- 9 áreas (`src/db/data/rubros.ts`): Corporativo y societario, Corporativo transaccional, Contratos mercantiles, Contratos civiles y familia, Laboral, Marcas, Resolución de conflictos, Bancario y Notarial. 108 servicios; 11 nuevos en borrador (aportación de bienes, due diligence, compraventa de acciones, joint venture, negociaciones, consignación, testamento, donación, reglamento interior, despidos, desocupación de inmueble).
- Resolución de conflictos entra por "¿Qué conflicto tienes?" (`src/db/data/conflictos.ts`) y se divide en civil y mercantil, laboral, constitucional, penal (solo delitos económicos) y administrativo/tributario.
- Constitución de sociedades explica los tipos de sociedad (S.A. primero). Textos en borrador por validar.
- Aviso de confidencialidad y "respuesta en menos de 24 horas" en inicio, áreas y servicios. Menú: "Resolver un conflicto".
- `npm run servicios-nuevos` reacomoda la base existente (corre solo en `vercel-build`).

## Stack
Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · PostgreSQL · Drizzle ORM · Better Auth · Zod · Vitest.

## Correr en local
```bash
cp .env.example .env.local        # ajustar DATABASE_URL y BETTER_AUTH_SECRET
npm install
npx drizzle-kit migrate           # crea tablas
npx tsx src/db/seed.ts            # carga el catálogo propuesto (borra servicios y solicitudes existentes)
npm run dev                       # http://localhost:3000
npx vitest run                    # pruebas del motor de cotización
```

## Estructura
- `src/lib/quote/` motor de cotización (función pura, compartida entre navegador y servidor) y sus pruebas.
- `src/db/` esquema, conexión y datos de ejemplo. Migraciones en `drizzle/`.
- `src/app/` páginas: `/`, `/servicios`, `/servicios/[slug]`, `/solicitud/[codigo]`, `/admin`.

## Versión de prueba en la nube (Vercel + Neon)

1. Importar el repositorio en Vercel. El script `vercel-build` aplica migraciones, carga el catálogo si la base está vacía y los planes y plantillas de ejemplo, y compila.
2. En el proyecto de Vercel, agregar la base Neon desde *Storage* (crea `DATABASE_URL` y `DATABASE_URL_UNPOOLED`).
3. Variables: `BETTER_AUTH_SECRET` (aleatorio), `CRON_SECRET` (aleatorio), `STORAGE_DRIVER=db`, `ADMIN_INICIAL=<correo del primer admin>`. La dirección del sitio se toma de Vercel si no se define `APP_URL`.
4. Registrarse con el correo de `ADMIN_INICIAL`: esa cuenta nace como admin y se le pide activar la verificación en dos pasos.

5. Archivos de hasta 10 MB: Vercel limita las subidas a 4.5 MB. Para subir más (plan Pro): Fluid compute, memoria "Performance (4 GB)", `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1` y volver a desplegar ([detalle](https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib)).
6. Sitio público: `APP_URL=https://<dominio>`, `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_CONTACT_WHATSAPP`, `NEXT_PUBLIC_CONTACT_EMAIL` y `TRANSFER_INFO`. Dejar `PAYMENT_PROVIDER` vacío mientras se cobre por transferencia.

`vercel.json` programa el resumen diario de agenda (7:00 a. m. de Guatemala). Sin proveedor de correo, los avisos quedan en `/admin/correos` y la recuperación de contraseña no llega.

## Entrega 17: lista para firma y planes con precio

- **Documentos notariales** (`src/lib/phases/templates.ts`, lista BORRADOR por validar): constituciones, modificaciones, mandatos, compraventa de inmueble, préstamo con garantía, prenda, donación, testamento, reconocimiento de deuda, declaración jurada, legalización de firmas, etc. Tienen fase "Firma ante notario" (y, si se inscriben, ingreso al registro e inscripción). En su ficha del catálogo dice "Se firma en persona ante notario".
- Al empezar la fase de firma, al cliente le llega **"Tu documento ya está listo para firma"**. En su portal propone dónde (oficina o visita del notario), hasta 3 días con mañana/tarde, quiénes firman y una nota. Si tiene un pago pendiente, primero paga.
- El abogado asignado (o los admin) recibe un correo, ve las opciones en la ficha y confirma la fecha con "Agendar firma"; el cliente ve "Firma confirmada".
- **Planes**: Arranque Q1,500, Pyme Q4,500, Empresa Q7,000 al mes. Reuniones virtuales (en Pyme y Empresa pueden ser presenciales según disponibilidad). Nuevo campo "Aplican restricciones" (editable en /admin/planes). En litigio el plan cubre solo la evaluación inicial (y en Empresa la demanda inicial). `npm run planes-ejemplo -- --actualizar` aplica precios y textos a planes existentes.
- Migración `0014_firma_y_restricciones`.

## Entrega 18: casos por abogado, entrega de documentos y "Mis documentos"

- **Acceso por caso** (`src/lib/access.ts`): un abogado solo ve, descarga y modifica las solicitudes que tiene asignadas (lista, ficha, agenda, generar documento, descargas y todas las acciones). Las solicitudes sin asignar, clientes, suscripciones, pagos y métricas son solo para administradores, que son quienes asignan casos.
- **Entregar al cliente** (ficha › Documentos › "Subir un documento para el cliente"): PDF, JPG o PNG con nombre visible, mensaje, marca de agua opcional "Copia para <cliente> · LegalFix" (`src/lib/watermark.ts`, pdf-lib) y aviso por correo. El Word nunca se comparte: el generado queda interno y se rechaza subirlo o compartirlo.
- **Mis documentos** (`/portal/historial`): por trámite, lo que se le entregó, lo que pagó (anticipo, saldo, cuotas) y lo que envió; más los pagos del plan. Sirve de respaldo si pierde un documento.
- Migración `0015_documentos_para_cliente` (documents.title y client_message).

## Entrega 19: planes concretos, contacto y más bancario

- **Planes** (`npm run planes-ejemplo -- --actualizar`): Arranque Q1,500, Pyme Q5,000, Empresa Q9,000 (valores dentro de los rangos que dio la firma, por validar). Cupos de asesorías, contratos simples, análisis, legalizaciones, documentos corporativos, análisis de conflicto y litigios. Los créditos pueden ser **mensuales o anuales** (`plan_allowances.period`, p. ej. "3 litigios al año"). Restricciones explícitas: contratos simples (≤10 páginas, 2 partes), asesoría = 1 hora, legalizaciones ≤10 páginas, litigios grandes aparte, sin cuota litis, gastos aparte.
- **Plan a la medida** y **/contacto**: formulario (se guarda en `contact_messages` y avisa a los admin), enlaces a WhatsApp y correo con `NEXT_PUBLIC_CONTACT_WHATSAPP` y `NEXT_PUBLIC_CONTACT_EMAIL` (PENDIENTE que la firma los dé). Bandeja en /admin/mensajes.
- **Bancario**: cancelación de hipoteca o prenda, leasing, factoraje, fideicomiso de garantía, cesión de créditos (borrador). Ejecución de garantía en la vía de apremio va en Resolución de conflictos y se muestra también en Bancario ("Cobros y ejecuciones", `RELATED_SERVICES`).
- Migración `0016_creditos_anuales_y_contacto`.

## Entrega 20: revisión del catálogo (13 dic 2026)

- Cada servicio tiene una explicación sencilla (`src/db/data/resumenes.ts`) y una tabla de **costos oficiales** separada de los honorarios (`src/db/data/costos-oficiales.ts`, con fuente por línea y marca "por confirmar").
- Resolución de conflictos en ramas amplias: civil y mercantil, penal, administrativo, constitucional, laboral y fiscal. Los recursos sueltos se retiraron (`src/db/data/cambios-catalogo.ts`; se desactivan, no se borran).
- 8 trámites nuevos en borrador; acuerdo de confidencialidad y carta de abogado cambiados de área; un duplicado retirado.
- `npm run servicios-nuevos` aplica cambios de nombre, retiros, textos (solo en borradores) y entradas "¿Qué necesitas?".
