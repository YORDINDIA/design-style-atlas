import type { MetadataRoute } from "next";
import { getAllStyles, getCategories } from "./lib/styles";
import { SITE_URL } from "./lib/site";
import { AGENT_GUIDES, categorySlug, getComparePairs } from "./lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const styles = getAllStyles();
  // Checkout timestamps describe the build, not the editorial history. Omit
  // optional lastModified until authoritative per-page dates are available.
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/compare`, changeFrequency: "weekly", priority: 0.9 },
    ...styles.map((s) => ({
      url: `${SITE_URL}/styles/${s.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Category hubs: one indexable landing page per DESIGN.md category.
    ...getCategories(styles).map((c) => ({
      url: `${SITE_URL}/categories/${categorySlug(c.name)}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    // Agent setup guides: capture "DESIGN.md for <agent>" intent.
    ...AGENT_GUIDES.map((g) => ({
      url: `${SITE_URL}/guides/${g.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${SITE_URL}/what-is-design-md`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    // Pre-rendered compare pairs for "X vs Y" searches.
    ...getComparePairs(styles).map(([a, b]) => ({
      url: `${SITE_URL}/compare/${a}-vs-${b}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
