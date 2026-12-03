import defaultConfig from "../../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";
import { buildLlmsFullTxt, getCanonicalSiteUrl } from "@/lib/seo-pages";

export const dynamic = "force-static";

export function GET() {
  const siteUrl = getCanonicalSiteUrl();
  const body = buildLlmsFullTxt(defaultConfig as HomestayConfig, siteUrl);

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
