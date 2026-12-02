import defaultConfig from "../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";
import {
  buildLodgingBusinessJsonLd,
  buildWebSiteJsonLd,
  getCanonicalSiteUrl,
  serializeJsonLd,
} from "@/lib/seo-pages";
import { HomestayClientExperience } from "@/components/HomestayClientExperience";

export const dynamic = "force-static";

export default function HomePage() {
  const config = defaultConfig as HomestayConfig;
  const siteUrl = getCanonicalSiteUrl();

  const websiteJsonLd = buildWebSiteJsonLd(config, siteUrl);
  const lodgingJsonLd = buildLodgingBusinessJsonLd(config, siteUrl, "/");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([websiteJsonLd, lodgingJsonLd]),
        }}
      />
      <HomestayClientExperience config={config} />
    </>
  );
}
