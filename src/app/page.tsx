import defaultConfig from "../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";
import {
  buildFaqJsonLd,
  buildLodgingBusinessJsonLd,
  getCanonicalSiteUrl,
  MAIN_PAGE_FAQS,
  serializeJsonLd,
} from "@/lib/seo-pages";
import { HomestayClientExperience } from "@/components/HomestayClientExperience";

export const dynamic = "force-static";

export default function HomePage() {
  const config = defaultConfig as HomestayConfig;
  const siteUrl = getCanonicalSiteUrl();

  const lodgingJsonLd = buildLodgingBusinessJsonLd(config, siteUrl, "/");
  const faqJsonLd = buildFaqJsonLd(MAIN_PAGE_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([lodgingJsonLd, faqJsonLd]),
        }}
      />
      <HomestayClientExperience config={config} />
    </>
  );
}
