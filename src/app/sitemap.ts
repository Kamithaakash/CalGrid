import type { MetadataRoute } from "next";
import {
  DEFAULT_LAST_MODIFIED,
  PUBLISHED_STATIC_ROUTES,
  getPublishedCalculators,
} from "@/data/calculators";
import { buildCanonicalUrl } from "@/lib/schema";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = PUBLISHED_STATIC_ROUTES.map(
    (route) => ({
      url: buildCanonicalUrl(route.path),
      lastModified: DEFAULT_LAST_MODIFIED,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }),
  );

  const calculatorEntries: MetadataRoute.Sitemap = getPublishedCalculators().map(
    (calc) => ({
      url: buildCanonicalUrl(`/calculators/${calc.slug}`),
      lastModified: calc.lastModified,
      changeFrequency: "monthly",
      priority: calc.priority,
    }),
  );

  return [...staticEntries, ...calculatorEntries];
}
