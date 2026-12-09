import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { PricingConfig, Quote, Answers } from "@/lib/quote/types";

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
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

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
  acceptedTermsAt: timestamp("accepted_terms_at", { withTimezone: true }).notNull(),
  acceptedPrivacyAt: timestamp("accepted_privacy_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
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

export type Service = typeof services.$inferSelect;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type ServiceRequest = typeof serviceRequests.$inferSelect;
