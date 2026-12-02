import defaultConfig from "../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";
import { getLowestActiveStartingPrice } from "@/lib/pricing";
import { HomestayClientExperience } from "@/components/HomestayClientExperience";

export const dynamic = "force-static";

export default function HomePage() {
  const config = defaultConfig as HomestayConfig;
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://website.aveairah-homestay.workers.dev"
  ).replace(/\/$/, "");
  const lowest = getLowestActiveStartingPrice(config);
  const highest = Math.max(...config.roomCategories.map((r) => r.startingPrice));

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: config.business.displayName,
    description:
      "A peaceful, comfortable, and homely retreat surrounded by greenery in Kerala, India.",
    url: baseUrl,
    telephone: config.business.primaryPhone,
    email: config.business.email,
    image: [
      `${baseUrl}/images/homestay-exterior.jpg`,
      `${baseUrl}/images/room-bright.jpg`,
      `${baseUrl}/images/room-dark-floor.jpg`,
      `${baseUrl}/images/room-wood-ceiling.jpg`,
    ],
    address: {
      "@type": "PostalAddress",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    hasMap: config.business.googleMapsUrl,
    numberOfRooms:
      config.propertyInventory.totalRooms + config.propertyInventory.outhouses,
    priceRange: `₹${lowest} - ₹${highest}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <HomestayClientExperience config={config} />
    </>
  );
}
