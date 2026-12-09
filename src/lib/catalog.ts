import "server-only";
import { asc, eq, and } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, services, serviceCategories } from "@/db";
import { pricingConfigSchema } from "@/lib/quote/types";
import { startingPrice } from "@/lib/quote/engine";

export const CATALOG_TAG = "catalog";

export async function getCatalog() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const [cats, svcs] = await Promise.all([
    db.select().from(serviceCategories).orderBy(asc(serviceCategories.sortOrder)),
    db
      .select()
      .from(services)
      .where(eq(services.active, true))
      .orderBy(asc(services.sortOrder), asc(services.name)),
  ]);

  return cats
    .map((c) => ({
      ...c,
      services: svcs
        .filter((s) => s.categoryId === c.id)
        .map((s) => {
          const pricing = pricingConfigSchema.parse(s.pricing);
          return {
            slug: s.slug,
            name: s.name,
            summary: s.summary,
            estimatedTime: s.estimatedTime,
            pricingType: s.pricingType,
            isDraft: s.isDraft,
            currency: pricing.currency,
            from: startingPrice(pricing),
          };
        }),
    }))
    .filter((c) => c.services.length > 0);
}

export async function getService(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const [row] = await db
    .select({ service: services, category: serviceCategories })
    .from(services)
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .where(and(eq(services.slug, slug), eq(services.active, true)))
    .limit(1);
  if (!row) return null;
  return { ...row.service, pricing: pricingConfigSchema.parse(row.service.pricing), category: row.category };
}

export async function getActiveSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await db.select({ slug: services.slug }).from(services).where(eq(services.active, true));
  return rows.map((r) => r.slug);
}
