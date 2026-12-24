import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { PricingConfig, Quote, Answers } from "@/lib/quote/types";
import type { ConflictMatch } from "@/lib/conflicts";
import { sql } from "drizzle-orm";
import { user } from "./auth-schema";

export * from "./auth-schema";

/**
 * Jurisdicciones: permite expandir a otros países de LatAm sin cambiar el esquema.
 * La tasa de impuesto vive aquí y no en el código.
 */
export const jurisdictions = pgTable("jurisdictions", {
  code: varchar("code", { length: 2 }).primaryKey(), // ISO 3166-1 alfa-2, p. ej. "GT"
  name: text("name").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(), // ISO 4217, p. ej. "GTQ"
  taxLabel: text("tax_label").notNull(), // p. ej. "IVA"
  taxRate: numeric("tax_rate", { precision: 5, scale: 4 }).notNull(), // 0.1200
  active: boolean("active").notNull().default(true),
});

export const serviceCategories = pgTable("service_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** Segundo nivel del catálogo: el área dentro de un rubro (p. ej. Litigio > Laboral). */
export const serviceAreas = pgTable("service_areas", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => serviceCategories.id),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const pricingTypeEnum = pgEnum("pricing_type", ["fixed", "variable", "custom"]);

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  jurisdictionCode: varchar("jurisdiction_code", { length: 2 })
    .notNull()
    .references(() => jurisdictions.code),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => serviceCategories.id),
  areaId: uuid("area_id").references(() => serviceAreas.id),
  name: text("name").notNull(),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  scope: text("scope").array().notNull().default([]),
  excluded: text("excluded").array().notNull().default([]),
  deliverables: text("deliverables").array().notNull().default([]),
  requirements: text("requirements").array().notNull().default([]),
  estimatedTime: text("estimated_time").notNull(),
  pricingType: pricingTypeEnum("pricing_type").notNull(),
  /** Configuración del cotizador. Se edita sin tocar código. Ver src/lib/quote/types.ts */
  pricing: jsonb("pricing").$type<PricingConfig>().notNull(),
  requiresNotary: boolean("requires_notary").notNull().default(false),
  requiresRegistry: boolean("requires_registry").notNull().default(false),
  requiresLawyerReview: boolean("requires_lawyer_review").notNull().default(true),
  terms: text("terms").notNull().default(""),
  /** true mientras el contenido y los precios no hayan sido validados por el fundador. */
  isDraft: boolean("is_draft").notNull().default(true),
  /** false: el cliente ve "Precio por confirmar" y recibe una cotización manual. */
  priceConfirmed: boolean("price_confirmed").notNull().default(false),
  /** Uso interno: MVP, Fase 2, Evaluar. */
  recommendation: text("recommendation"),
  /** Uso interno: costos de terceros esperados, notas del fundador. */
  internalNotes: text("internal_notes"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Clientes de la firma (CRM). Se crean o se asocian solos cuando llega una solicitud:
 * por empresa (nombre normalizado) o, si no hay empresa, por el correo de la persona.
 */
export const clientKindEnum = pgEnum("client_kind", ["persona", "empresa"]);
export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: clientKindEnum("kind").notNull(),
    name: text("name").notNull(),
    /** Nombre normalizado (sin tildes ni forma societaria, palabras ordenadas) para encontrar duplicados. */
    nameKey: text("name_key").notNull(),
    taxId: varchar("tax_id", { length: 30 }),
    email: text("email"),
    phone: text("phone"),
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("clients_name_key_idx").on(t.nameKey)],
);

export const clientContacts = pgTable(
  "client_contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    position: text("position"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("client_contacts_email_idx").on(t.email), uniqueIndex("client_contacts_client_email_uq").on(t.clientId, t.email)],
);

export const requestStatusEnum = pgEnum("request_status", [
  "nueva",
  "en_revision",
  "cotizada",
  "aceptada",
  "en_proceso",
  "completada",
  "rechazada",
  "cancelada",
]);

export const serviceRequests = pgTable("service_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Código legible para el cliente, p. ej. "NF-7K2Q9D". */
  reference: varchar("reference", { length: 16 }).notNull().unique(),
  serviceId: uuid("service_id")
    .notNull()
    .references(() => services.id),
  /** Cuenta del cliente, si solicitó con sesión iniciada. */
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  /** Cliente (persona o empresa) al que pertenece el asunto. */
  clientId: uuid("client_id").references(() => clients.id, { onDelete: "set null" }),
  /** Abogado de la firma responsable de la solicitud. */
  assignedTo: text("assigned_to").references(() => user.id, { onDelete: "set null" }),
  status: requestStatusEnum("status").notNull().default("nueva"),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull(),
  companyName: text("company_name"),
  message: text("message"),
  answers: jsonb("answers").$type<Answers>().notNull(),
  /** Copia de la cotización indicativa al momento de la solicitud (no cambia si luego cambian los precios). */
  quoteSnapshot: jsonb("quote_snapshot").$type<Quote>().notNull(),
  pricingSnapshot: jsonb("pricing_snapshot").$type<PricingConfig>().notNull(),
  /** Si el cliente vio un precio al solicitar (false = "precio por confirmar"). */
  priceShownToClient: boolean("price_shown_to_client").notNull().default(false),
  /** Cómo eligió pagar el cliente: "total" (todo al pedir, con o sin cuotas) o "mitad" (50 % de anticipo y 50 % contra entrega). */
  paymentPlan: varchar("payment_plan", { length: 10 }),
  acceptedTermsAt: timestamp("accepted_terms_at", { withTimezone: true }).notNull(),
  acceptedPrivacyAt: timestamp("accepted_privacy_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Plantillas de documentos (cartas, contratos, escritos). El contenido legal lo redacta y valida la firma:
 * mientras una plantilla esté en "borrador", lo que genere lleva la marca "BORRADOR – plantilla no validada".
 */
export const templateStatusEnum = pgEnum("template_status", ["borrador", "validada"]);
export const documentTemplates = pgTable("document_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  body: text("body").notNull(),
  status: templateStatusEnum("status").notNull().default("borrador"),
  version: integer("version").notNull().default(1),
  updatedBy: text("updated_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Documentos que el cliente o la firma suben a una solicitud. El archivo vive fuera de /public. */
export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id")
    .notNull()
    .references(() => serviceRequests.id, { onDelete: "cascade" }),
  uploadedBy: text("uploaded_by").notNull(), // "cliente:<userId>" o "admin:<usuario>"
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  sha256: varchar("sha256", { length: 64 }).notNull(),
  storageKey: text("storage_key").notNull().unique(),
  /** Si el cliente lo ve en su portal. Los documentos que genera la firma empiezan ocultos hasta revisarlos. */
  visibleToClient: boolean("visible_to_client").notNull().default(true),
  /** Plantilla y versión con que se generó (si se generó). */
  templateId: uuid("template_id").references(() => documentTemplates.id, { onDelete: "set null" }),
  templateVersion: integer("template_version"),
  /** Nombre que ve el cliente (p. ej. "Comprobante de ingreso al Registro Mercantil"). */
  title: text("title"),
  /** Mensaje de la firma que acompaña al documento en el portal del cliente. */
  clientMessage: text("client_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Bitácora de auditoría: cada cambio relevante en una solicitud queda registrado. */
export const requestEvents = pgTable("request_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id")
    .notNull()
    .references(() => serviceRequests.id),
  type: text("type").notNull(), // "creada", "estado_cambiado", "nota"
  actor: text("actor").notNull(), // "cliente", "admin:<usuario>"
  data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Notas sobre una solicitud. "interna" solo la ve la firma; "cliente" se muestra en el portal del cliente.
 * No se editan ni se borran: quedan como historial.
 */
export const noteVisibilityEnum = pgEnum("note_visibility", ["interna", "cliente"]);
export const requestNotes = pgTable(
  "request_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    visibility: noteVisibilityEnum("visibility").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("request_notes_request_idx").on(t.requestId)],
);

/**
 * Revisión de conflictos de interés. Guarda qué se buscó, qué coincidencias encontró el sistema
 * y la conclusión del abogado. El sistema solo sugiere coincidencias: decide el abogado.
 */
export const conflictResultEnum = pgEnum("conflict_result", ["sin_conflicto", "posible_conflicto", "conflicto"]);
export const conflictChecks = pgTable(
  "conflict_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    performedBy: text("performed_by").references(() => user.id, { onDelete: "set null" }),
    performedByName: text("performed_by_name").notNull(),
    terms: jsonb("terms").$type<string[]>().notNull(),
    matches: jsonb("matches").$type<ConflictMatch[]>().notNull(),
    result: conflictResultEnum("result").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("conflict_checks_request_idx").on(t.requestId)],
);

/** Entrada por problema: "Me deben dinero", "Quiero abrir una empresa"... */
export const clientNeeds = pgTable("client_needs", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const needServices = pgTable(
  "need_services",
  {
    needId: uuid("need_id")
      .notNull()
      .references(() => clientNeeds.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
    /** true = servicio adicional ("También te puede servir"), no lo principal. */
    extra: boolean("extra").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.needId, t.serviceId] })],
);

/** Bitácora general de cambios hechos desde el panel (precios, servicios...). */
export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  actor: text("actor").notNull(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Suscripciones. Un plan da "créditos" por tipo de servicio y por periodo mensual
 * (p. ej. 2 contratos sencillos al mes). quantity null = sin límite.
 * El cobro de la mensualidad se registra fuera de la plataforma hasta integrar pagos.
 */
export const subscriptionPlans = pgTable("subscription_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  /** Mensualidad en centavos, sin IVA. null = precio por confirmar. */
  priceMonthly: integer("price_monthly"),
  currency: varchar("currency", { length: 3 }).notNull().default("GTQ"),
  /** Beneficios que no son créditos (p. ej. "Respuesta en 24 h hábiles"). */
  features: text("features").array().notNull().default([]),
  /** "Aplican restricciones": lo que el plan no cubre o cubre con límites (se muestra en /planes). */
  restrictions: text("restrictions").array().notNull().default([]),
  isDraft: boolean("is_draft").notNull().default(true),
  /** Visible en /planes. */
  active: boolean("active").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const planAllowances = pgTable("plan_allowances", {
  id: uuid("id").primaryKey().defaultRandom(),
  planId: uuid("plan_id")
    .notNull()
    .references(() => subscriptionPlans.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: integer("quantity"),
  serviceIds: jsonb("service_ids").$type<string[]>().notNull().default([]),
  /** "mes" = se renueva cada mes; "año" = cupo anual (p. ej. "1 litigio al año"). */
  period: varchar("period", { length: 4 }).$type<"mes" | "año">().notNull().default("mes"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const subscriptionStatusEnum = pgEnum("subscription_status", ["solicitada", "activa", "pausada", "cancelada"]);
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id),
    planId: uuid("plan_id")
      .notNull()
      .references(() => subscriptionPlans.id),
    status: subscriptionStatusEnum("status").notNull().default("solicitada"),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    contactName: text("contact_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    /** Inicio del primer periodo. Los periodos se cuentan por mes desde aquí. */
    startedAt: timestamp("started_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    /** Cancelación pedida por el cliente: el plan sigue hasta esta fecha (fin del mes pagado o de la permanencia). */
    cancelAt: timestamp("cancel_at", { withTimezone: true }),
    cancelRequestedAt: timestamp("cancel_requested_at", { withTimezone: true }),
    /** Hubo litigio trabajado antes de los 12 meses: la firma revisa y le dice al cliente el monto. */
    cancelReview: boolean("cancel_review").notNull().default(false),
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Un cliente tiene a lo sumo una suscripción vigente (solicitada, activa o pausada).
    uniqueIndex("subscriptions_one_open_per_client").on(t.clientId).where(sql`status <> 'cancelada'`),
  ],
);

/** Cada solicitud cubierta por el plan consume un crédito del periodo en que se aplicó. */
export const creditUses = pgTable("credit_uses", {
  id: uuid("id").primaryKey().defaultRandom(),
  subscriptionId: uuid("subscription_id")
    .notNull()
    .references(() => subscriptions.id),
  allowanceId: uuid("allowance_id")
    .notNull()
    .references(() => planAllowances.id),
  requestId: uuid("request_id")
    .notNull()
    .unique()
    .references(() => serviceRequests.id),
  periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
  actor: text("actor").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Datos del expediente de un asunto (litigio, trámite registral, etc.). Uno por solicitud. */
export const caseFiles = pgTable("case_files", {
  requestId: uuid("request_id")
    .primaryKey()
    .references(() => serviceRequests.id, { onDelete: "cascade" }),
  caseNumber: text("case_number").notNull().default(""),
  court: text("court").notNull().default(""),
  stage: text("stage").notNull().default(""),
  opposingCounsel: text("opposing_counsel").notNull().default(""),
  /** Etapa visible en el portal del cliente. */
  stageVisibleToClient: boolean("stage_visible_to_client").notNull().default(true),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Audiencias, plazos y diligencias. Las fechas las ingresa el abogado: la plataforma no calcula plazos legales.
 * allDay: solo fecha (vence al final del día en Guatemala).
 */
export const deadlineKindEnum = pgEnum("deadline_kind", ["audiencia", "plazo", "diligencia", "otro"]);
export const deadlineStatusEnum = pgEnum("deadline_status", ["pendiente", "cumplido", "cancelado"]);
export const caseDeadlines = pgTable(
  "case_deadlines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    kind: deadlineKindEnum("kind").notNull(),
    title: text("title").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    allDay: boolean("all_day").notNull().default(true),
    location: text("location").notNull().default(""),
    responsibleId: text("responsible_id").references(() => user.id, { onDelete: "set null" }),
    status: deadlineStatusEnum("status").notNull().default("pendiente"),
    visibleToClient: boolean("visible_to_client").notNull().default(false),
    notes: text("notes").notNull().default(""),
    createdBy: text("created_by").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("case_deadlines_due_idx").on(t.status, t.dueAt)],
);

/**
 * Bandeja de correos salientes. Todo aviso queda aquí; si no hay proveedor configurado se marca "sin_proveedor"
 * y no se envía. Los correos no incluyen detalles del caso: solo la referencia y un enlace al portal.
 */
export const emailStatusEnum = pgEnum("email_status", ["pendiente", "enviado", "sin_proveedor", "error"]);
export const emailOutbox = pgTable(
  "email_outbox",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    to: text("to").notNull(),
    subject: text("subject").notNull(),
    text: text("text").notNull(),
    html: text("html").notNull(),
    requestId: uuid("request_id").references(() => serviceRequests.id, { onDelete: "set null" }),
    status: emailStatusEnum("status").notNull().default("pendiente"),
    provider: text("provider"),
    providerId: text("provider_id"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
  },
  (t) => [index("email_outbox_created_idx").on(t.createdAt)],
);

export type Service = typeof services.$inferSelect;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type DocumentTemplate = typeof documentTemplates.$inferSelect;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type PlanAllowance = typeof planAllowances.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type CaseDeadline = typeof caseDeadlines.$inferSelect;

/** bytea de Postgres para guardar archivos en la base (solo en la versión de prueba en la nube). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

/**
 * Archivos de documentos cuando STORAGE_DRIVER=db (versión de prueba en la nube, donde no hay disco
 * permanente). En producción se usará un bucket privado con cifrado; ver src/lib/storage.ts.
 */
export const storedFiles = pgTable("stored_files", {
  key: text("key").primaryKey(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Requisitos que entrega el cliente para su solicitud (formularios de src/lib/intake/forms).
 * Se guarda como borrador mientras lo llena; "enviado" cuando lo manda a la firma.
 */
export const intakeStatusEnum = pgEnum("intake_status", ["borrador", "enviado", "por_corregir"]);
export const requestIntakes = pgTable("request_intakes", {
  requestId: uuid("request_id")
    .primaryKey()
    .references(() => serviceRequests.id, { onDelete: "cascade" }),
  formId: varchar("form_id", { length: 80 }).notNull(),
  answers: jsonb("answers").$type<import("@/lib/intake/types").IntakeAnswers>().notNull(),
  status: intakeStatusEnum("status").notNull().default("borrador"),
  /** El cliente pidió que un abogado lo llame antes de seguir. */
  wantsCall: boolean("wants_call").notNull().default(false),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  /** Lo que el abogado pidió corregir o completar (el cliente lo ve en su portal). */
  reviewNote: text("review_note"),
  /** El abogado confirmó que los datos están completos. */
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  approvedBy: text("approved_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Pagos con tarjeta. Un pago es de una solicitud (precio fijo al pedir, o cobro que envía la firma tras cotizar)
 * o del mes de un plan. El monto se guarda en centavos, con IVA incluido; el desglose va en `breakdown`.
 * El estado lo confirma siempre la pasarela (al volver del pago o por su aviso), nunca el navegador.
 */
export const paymentStatusEnum = pgEnum("payment_status", ["pendiente", "pagado", "fallido", "expirado", "cancelado"]);
export const paymentKindEnum = pgEnum("payment_kind", ["servicio", "plan"]);
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: paymentKindEnum("kind").notNull(),
    requestId: uuid("request_id").references(() => serviceRequests.id, { onDelete: "set null" }),
    subscriptionId: uuid("subscription_id").references(() => subscriptions.id, { onDelete: "set null" }),
    clientId: uuid("client_id").references(() => clients.id, { onDelete: "set null" }),
    description: text("description").notNull(),
    amountCents: integer("amount_cents").notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("GTQ"),
    breakdown: jsonb("breakdown").$type<{ label: string; amount: number }[]>().notNull().default([]),
    status: paymentStatusEnum("status").notNull().default("pendiente"),
    /** "prueba" (simulado, no cobra) o "recurrente". */
    provider: varchar("provider", { length: 20 }).notNull(),
    providerCheckoutId: text("provider_checkout_id"),
    /** Quién creó el cobro: "cliente" (pago al pedir) o "firma:<id>" (cobro enviado por un abogado). */
    createdBy: text("created_by").notNull(),
    /** "total", "anticipo" (50 % al pedir) o "saldo" (el otro 50 %, contra entrega). */
    part: varchar("part", { length: 10 }).notNull().default("total"),
    /** Cuotas con las que el cliente pagó con tarjeta de crédito (null = de contado). */
    installments: integer("installments"),
    payerEmail: text("payer_email").notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("payments_request_idx").on(t.requestId),
    index("payments_subscription_idx").on(t.subscriptionId),
    uniqueIndex("payments_checkout_idx").on(t.provider, t.providerCheckoutId),
  ],
);
export type Payment = typeof payments.$inferSelect;

/**
 * Fases de una solicitud, para que el cliente vea en qué va su trámite ("fase 3 de 7").
 * Se copian de la plantilla del servicio (src/lib/phases) al crear la solicitud; el abogado las avanza.
 */
export const phaseStatusEnum = pgEnum("phase_status", ["pendiente", "en_curso", "hecha"]);
export type SigningRequest = {
  /** "oficina" = en la oficina de la firma; "visita" = el notario va al lugar del cliente. */
  mode: "oficina" | "visita";
  address?: string;
  /** Opciones de fecha y franja que propone el cliente ("2026-12-17 mañana"). */
  options: string[];
  signers: string;
  note?: string;
  sentAt: string;
};

export const requestPhases = pgTable(
  "request_phases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    key: varchar("key", { length: 40 }).notNull(),
    /** Tipo especial: "datos", "revision", "firma", "comprobante", "entrega" o null. */
    kind: varchar("kind", { length: 20 }),
    label: text("label").notNull(),
    description: text("description").notNull().default(""),
    /** Tiempo estimado en palabras ("2 a 3 días hábiles"). */
    estimate: text("estimate"),
    position: integer("position").notNull(),
    status: phaseStatusEnum("status").notNull().default("pendiente"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    /** Nota para el cliente (p. ej. un retraso y su motivo). */
    clientNote: text("client_note"),
    /** Firma: fecha y forma (en la oficina, a domicilio, envío a firma). */
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    scheduleDetail: text("schedule_detail"),
    /** Firma: lo que propuso el cliente desde su portal (forma, lugar, fechas, quiénes firman). */
    signingRequest: jsonb("signing_request").$type<SigningRequest>(),
    /** Comprobante adjunto (p. ej. el de ingreso al Registro Mercantil), compartido con el cliente. */
    documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
  },
  (t) => [uniqueIndex("request_phases_uq").on(t.requestId, t.key), index("request_phases_request_idx").on(t.requestId)],
);
export type RequestPhase = typeof requestPhases.$inferSelect;

/** Mensajes de la página de Contacto (incluye "Quiero un plan a la medida"). */
export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  company: text("company"),
  /** "plan_medida", "consulta", "otro". */
  topic: varchar("topic", { length: 20 }).notNull(),
  message: text("message").notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export type ContactMessage = typeof contactMessages.$inferSelect;

/**
 * Constancia de aceptación de los Términos y la Política de privacidad: qué versión aceptó,
 * dónde (registro, solicitud, pago, plan), cuándo y desde qué conexión.
 */
export const legalAcceptances = pgTable(
  "legal_acceptances",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    email: text("email"),
    /** "registro", "solicitud", "pago", "plan". */
    context: varchar("context", { length: 20 }).notNull(),
    /** Referencia de la solicitud o id de la suscripción, si aplica. */
    subject: text("subject"),
    termsVersion: varchar("terms_version", { length: 40 }).notNull(),
    privacyVersion: varchar("privacy_version", { length: 40 }).notNull(),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("legal_acceptances_user_idx").on(t.userId)],
);
export type LegalAcceptance = typeof legalAcceptances.$inferSelect;
