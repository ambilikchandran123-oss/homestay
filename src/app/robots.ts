import type { MetadataRoute } from "next";
import { getCanonicalSiteUrl } from "@/lib/seo-pages";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getCanonicalSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
