import "server-only";
import { asc, eq, and } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, services, serviceCategories, serviceAreas, clientNeeds, needServices, type Service } from "@/db";
import { pricingConfigSchema } from "@/lib/quote/types";
import { startingPrice } from "@/lib/quote/engine";
import { CONFLICT_CHOICES } from "@/db/data/conflictos";
import type { SearchItem } from "@/lib/search";

export const CATALOG_TAG = "catalog";

function toCard(s: Service) {
  const pricing = pricingConfigSchema.parse(s.pricing);
  return {
    slug: s.slug,
    name: s.name,
    summary: s.summary,
    estimatedTime: s.estimatedTime,
    pricingType: s.pricingType,
    isDraft: s.isDraft,
    priceConfirmed: s.priceConfirmed,
    currency: pricing.currency,
    from: s.priceConfirmed ? startingPrice(pricing) : null,
  };
}
export type ServiceCardData = ReturnType<typeof toCard>;

/** Rubros → áreas → servicios activos. */
export async function getCatalog() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const [cats, areas, svcs] = await Promise.all([
    db.select().from(serviceCategories).orderBy(asc(serviceCategories.sortOrder)),
    db.select().from(serviceAreas).orderBy(asc(serviceAreas.sortOrder)),
    db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sortOrder), asc(services.name)),
  ]);

  return cats
    .map((c) => {
      const inCat = svcs.filter((s) => s.categoryId === c.id);
      const catAreas = areas
        .filter((a) => a.categoryId === c.id)
        .map((a) => ({ ...a, services: inCat.filter((s) => s.areaId === a.id).map(toCard) }))
        .filter((a) => a.services.length > 0);
      const noArea = inCat.filter((s) => !s.areaId).map(toCard);
      if (noArea.length) catAreas.push({ id: `${c.id}-otros`, categoryId: c.id, slug: `${c.slug}-otros`, name: "Otros", sortOrder: 999, services: noArea });
      return { ...c, areas: catAreas, count: inCat.length };
    })
    .filter((c) => c.count > 0);
}

/** Datos del buscador: cada servicio con las frases del cliente que llevan a él. */
export async function getSearchIndex(): Promise<SearchItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const [catalog, needs] = await Promise.all([
    getCatalog(),
    db
      .select({ title: clientNeeds.title, slug: services.slug })
      .from(needServices)
      .innerJoin(clientNeeds, eq(needServices.needId, clientNeeds.id))
      .innerJoin(services, eq(needServices.serviceId, services.id))
      .where(eq(needServices.extra, false)),
  ]);
  return catalog.flatMap((c) =>
    c.areas.flatMap((a) =>
      a.services.map(({ slug, name, summary, pricingType, priceConfirmed, from, currency }) => ({
        slug,
        name,
        summary,
        category: c.name,
        area: a.name,
        phrases: [
          ...needs.filter((n) => n.slug === slug).map((n) => n.title),
          ...CONFLICT_CHOICES.filter((ch) => ch.service === slug).map((ch) => `${ch.title} ${ch.help}`),
        ],
        pricingType,
        priceConfirmed,
        from,
        currency,
      })),
    ),
  );
}

export async function getNeeds() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return db.select().from(clientNeeds).orderBy(asc(clientNeeds.sortOrder));
}

export async function getNeed(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const [need] = await db.select().from(clientNeeds).where(eq(clientNeeds.slug, slug)).limit(1);
  if (!need) return null;
  const rows = await db
    .select({ s: services, extra: needServices.extra })
    .from(needServices)
    .innerJoin(services, eq(needServices.serviceId, services.id))
    .where(and(eq(needServices.needId, need.id), eq(services.active, true)))
    .orderBy(asc(needServices.sortOrder));
  return {
    ...need,
    services: rows.filter((r) => !r.extra).map((r) => toCard(r.s)),
    extras: rows.filter((r) => r.extra).map((r) => toCard(r.s)),
  };
}

export async function getNeedSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await db.select({ slug: clientNeeds.slug }).from(clientNeeds);
  return rows.map((r) => r.slug);
}

export async function getService(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const [row] = await db
    .select({ service: services, category: serviceCategories, area: serviceAreas })
    .from(services)
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .leftJoin(serviceAreas, eq(services.areaId, serviceAreas.id))
    .where(and(eq(services.slug, slug), eq(services.active, true)))
    .limit(1);
  if (!row) return null;
  return {
    ...row.service,
    pricing: pricingConfigSchema.parse(row.service.pricing),
    category: row.category,
    area: row.area,
  };
}

export async function getActiveSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await db.select({ slug: services.slug }).from(services).where(eq(services.active, true));
  return rows.map((r) => r.slug);
}
