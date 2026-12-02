import type { MetadataRoute } from "next";
import { getCanonicalSiteUrl, SEO_LANDING_PAGE_LIST } from "@/lib/seo-pages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getCanonicalSiteUrl();
  const lastModified = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...SEO_LANDING_PAGE_LIST.map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
