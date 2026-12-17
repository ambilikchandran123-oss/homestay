import type { Metadata } from "next";
import type { HomestayConfig, RoomCategoryId } from "@/types/homestay";
import {
  buildDirectWhatsAppUrl,
  formatINR,
  getLowestActiveStartingPrice,
} from "@/lib/pricing";

export type SeoPageSlug =
  | "affordable-rooms-in-varkala"
  | "family-rooms-in-varkala";

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoHighlightItem {
  title: string;
  description: string;
}

export interface SeoLandingPageConfig {
  slug: SeoPageSlug;
  path: `/${SeoPageSlug}`;
  linkLabel: string;
  shortDescForLinks: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  eyebrow: string;
  h1: string;
  heroSummary: string;
  primaryRoomId: RoomCategoryId;
  heroImageId: string;
  secondaryImageIds: string[];
  introHeading: string;
  introParagraphs: string[];
  highlightsHeading: string;
  highlights: SeoHighlightItem[];
  faqs: SeoFaqItem[];
}

export const MAIN_PAGE_SEO = {
  title: "Rooms in Varkala | Aveariah Homestay — AC & Non-AC Stay",
  template: "%s | Aveariah Homestay",
  description:
    "Looking for rooms in Varkala? Stay at Aveariah Homestay — clean, affordable Non-AC & AC rooms and 1 outhouse in Varkala, Kerala. Direct call & WhatsApp booking.",
  keywords: [
    "rooms in varkala",
    "homestay in varkala",
    "varkala rooms",
    "affordable rooms in varkala",
    "family rooms in varkala",
    "ac rooms in varkala",
    "non ac rooms in varkala",
    "homestay with kitchen in varkala",
    "rooms with kitchen in varkala",
    "Aveariah Homestay",
    "Aveariah Homestay Varkala",
    "Aveairah Homestay",
    "Aveairah Homestay Varkala",
    "aveairah.com",
    "peaceful stay in varkala",
  ],
  ogDescription:
    "Clean AC & Non-AC rooms in Varkala surrounded by greenery. 4 rooms & 1 outhouse with direct phone and WhatsApp enquiry at Aveariah Homestay.",
};

export const SEO_LANDING_PAGES: Record<SeoPageSlug, SeoLandingPageConfig> = {
  "affordable-rooms-in-varkala": {
    slug: "affordable-rooms-in-varkala",
    path: "/affordable-rooms-in-varkala",
    linkLabel: "Affordable Rooms in Varkala",
    shortDescForLinks:
      "Clean budget Non-AC & AC rooms in Varkala with direct WhatsApp rates and zero OTA markup.",
    metaTitle: "Affordable Rooms in Varkala",
    metaDescription:
      "Find clean, affordable rooms in Varkala without middleman fees. Compare budget Non-AC and AC rooms at Aveariah Homestay in Varkala, Kerala and enquire directly on WhatsApp.",
    keywords: [
      "affordable rooms in varkala",
      "budget rooms in varkala",
      "cheap rooms in varkala",
      "budget homestay in varkala",
      "non ac rooms in varkala",
      "direct room booking varkala",
      "Aveariah Homestay Varkala",
    ],
    eyebrow: "Budget Stay in Varkala",
    h1: "Affordable Rooms in Varkala",
    heroSummary:
      "Enjoy clean, peaceful Non-AC and AC rooms in Varkala, Kerala with direct host pricing — no middleman fees or surprise commissions.",
    primaryRoomId: "non-ac",
    heroImageId: "room-dark-floor",
    secondaryImageIds: ["room-bright", "hero-porch", "living-area"],
    introHeading: "Honest Budget Rates Without Middleman Markups",
    introParagraphs: [
      "Finding clean, genuinely affordable rooms in Varkala can feel difficult when travel platforms add extra service charges onto base nightly tariffs. At Aveariah Homestay, you enquire directly with our family hosts by phone or WhatsApp.",
      "Choose our simple, comfortable Non-AC rooms for maximum value, or step up to an AC room during warmer months — all set in a calm residential neighbourhood in Varkala surrounded by garden greenery.",
    ],
    highlightsHeading: "Why Guests Choose Us for Budget Stays",
    highlights: [
      {
        title: "Direct Nightly Rates",
        description:
          "Enquire directly with the homestay by call or WhatsApp with transparent starting room rates.",
      },
      {
        title: "Non-AC & AC Choice",
        description:
          "Pick the budget-friendly Non-AC option or cool AC rooms based on your weather preference and budget.",
      },
      {
        title: "Fresh, Clean Bedrooms",
        description:
          "Crisp white bedding, private residential calm, and attentive hospitality at an affordable price.",
      },
      {
        title: "Flexible Date Quotes",
        description:
          "Confirm exact stay charges upfront based on your travel dates, season, and guest count.",
      },
    ],
    faqs: [
      {
        question: "What is the starting price for affordable rooms in Varkala at Aveariah Homestay?",
        answer:
          "Non-AC rooms start at our lowest nightly base rate, and both AC and Non-AC starting rates are shown live on this page. Contact us directly on WhatsApp or phone for the confirmed total for your exact dates.",
      },
      {
        question: "Why is direct booking more affordable than hotel apps?",
        answer:
          "Enquiring directly by WhatsApp or phone lets you confirm availability straight with the host without third-party platform fees.",
      },
      {
        question: "Are affordable Non-AC rooms suitable for solo guests and couples?",
        answer:
          "Yes. Our Non-AC rooms provide clean bedding, natural ventilation with ceiling fans, and a calm garden atmosphere suited for solo travellers, couples, and longer Varkala stays.",
      },
      {
        question: "Can I check room photos before booking?",
        answer:
          "Yes — tap any photograph on this page or on our main gallery to view full-screen room and property images before you send a booking enquiry.",
      },
    ],
  },
  "family-rooms-in-varkala": {
    slug: "family-rooms-in-varkala",
    path: "/family-rooms-in-varkala",
    linkLabel: "Family Rooms in Varkala",
    shortDescForLinks:
      "Safe, quiet 4-room + 1-outhouse homestay in Varkala with shared lounge and garden.",
    metaTitle: "Family Rooms in Varkala",
    metaDescription:
      "Safe, quiet family rooms in Varkala with 4 clean AC & Non-AC rooms, 1 private outhouse, shared sitting lounge, and lush greenery at Aveariah Homestay, Kerala.",
    keywords: [
      "family rooms in varkala",
      "family homestay in varkala",
      "family stay varkala",
      "group stay rooms varkala",
      "outhouse stay varkala",
      "safe homestay in varkala for families",
      "Aveariah Homestay Varkala",
    ],
    eyebrow: "Family & Group Stay in Varkala",
    h1: "Family Rooms in Varkala",
    heroSummary:
      "A calm, family-friendly homestay in Varkala featuring 4 clean bedrooms, 1 separate outhouse, a shared sitting lounge, and a peaceful garden.",
    primaryRoomId: "ac",
    heroImageId: "homestay-exterior",
    secondaryImageIds: ["room-wood-ceiling", "living-area", "hero-porch"],
    introHeading: "Designed for Calm, Comfortable Family Visits in Varkala",
    introParagraphs: [
      "Travelling with children or elders calls for more than just a bed — you want quiet sleep, clean spaces, a safe residential neighbourhood, and hosts you can call directly before arriving. Aveariah Homestay welcomes families into a peaceful Kerala home setting.",
      "With 4 AC & Non-AC rooms plus 1 separate outhouse available on the property, families and small groups can reserve multiple rooms together or request the outhouse for extra privacy while still sharing our common guest lounge, kitchen facility, and garden.",
    ],
    highlightsHeading: "Made for Families & Small Groups",
    highlights: [
      {
        title: "4 Rooms + 1 Private Outhouse",
        description:
          "Combine multiple bedrooms or enquire for the separate outhouse when travelling with extended family.",
      },
      {
        title: "Common Guest Lounge",
        description:
          "Spend relaxed evenings together in our shared sitting corner surrounded by homely greenery.",
      },
      {
        title: "Peaceful Garden Setting",
        description:
          "Quiet residential surroundings in Varkala away from late-night hostel noise.",
      },
      {
        title: "Direct Host Coordination",
        description:
          "Discuss bed count, extra-guest requirements, and exact check-in timing directly by call or WhatsApp.",
      },
    ],
    faqs: [
      {
        question: "How many guests or families can Aveariah Homestay accommodate?",
        answer:
          "The property has 4 rooms (AC and Non-AC options) plus 1 separate outhouse. Share your exact number of adults, children, and preferred dates via WhatsApp or phone so we can suggest the best room combination.",
      },
      {
        question: "Is Aveariah Homestay peaceful and safe for families with children?",
        answer:
          "Yes. We are in a quiet residential neighbourhood surrounded by flowering garden plants, offering a homely, family-friendly atmosphere rather than a party hostel.",
      },
      {
        question: "Can we book both AC and Non-AC rooms for one family trip?",
        answer:
          "Yes — families often book a mix of AC rooms and Non-AC rooms depending on preference. Mention how many of each room type you need when sending your enquiry.",
      },
      {
        question: "How are extra guest charges handled for family rooms?",
        answer:
          "Base room rates cover 2 guests per room, and any applicable extra-guest charge is clearly calculated in our WhatsApp estimator and confirmed upfront with the host.",
      },
    ],
  },
};

export const SEO_LANDING_PAGE_LIST: SeoLandingPageConfig[] = Object.values(
  SEO_LANDING_PAGES
);

export const GEO_META: Record<string, string> = {
  "geo.region": "IN-KL",
  "geo.placename": "Varkala, Kerala",
  "geo.position": "8.738945;76.705791",
  ICBM: "8.738945, 76.705791",
};

/** Resolves the canonical production origin, preferring explicit config or custom domain over *.vercel.app. */
export function getCanonicalSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (
    process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    !process.env.VERCEL_PROJECT_PRODUCTION_URL.endsWith(".vercel.app")
  ) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(
      /\/$/,
      ""
    );
  }
  return "https://www.aveairah.com";
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildLandingMetadata(page: SeoLandingPageConfig): Metadata {
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: {
      canonical: page.path,
      types: {
        "text/plain": [{ url: "/llms.txt", title: "Aveariah Homestay AI Summary" }],
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    other: GEO_META,
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: page.path,
      siteName: "Aveariah Homestay",
      title: `${page.metaTitle} | Aveariah Homestay`,
      description: page.metaDescription,
      images: [
        {
          url: "/images/homestay-exterior.jpg",
          width: 1024,
          height: 768,
          alt: `${page.h1} — Aveariah Homestay in Varkala, Kerala`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.metaDescription,
      images: ["/images/homestay-exterior.jpg"],
    },
  };
}

export const BRAND_ALTERNATE_NAMES = [
  "Aveariah Homestay Varkala",
  "Aveairah Homestay",
  "Aveairah Homestay Varkala",
  "AVEAIRAH HOMESTAY",
  "AVEARIAH HOMESTAY",
];

export function buildWebSiteJsonLd(config: HomestayConfig, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: config.business.displayName,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: `${siteUrl}/`,
    publisher: {
      "@id": `${siteUrl}/#lodging`,
    },
  };
}

export function buildLodgingBusinessJsonLd(
  config: HomestayConfig,
  siteUrl: string,
  pagePath = "/"
) {
  const lowest = getLowestActiveStartingPrice(config);
  const highest = Math.max(
    ...config.roomCategories.map((r) => r.startingPrice)
  );
  const canonicalPageUrl =
    pagePath === "/" ? `${siteUrl}/` : `${siteUrl}${pagePath}`;
  const hasAc = config.roomCategories.some((r) => r.enabled && r.id === "ac");

  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${siteUrl}/#lodging`,
    name: config.business.displayName,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: canonicalPageUrl,
    currenciesAccepted: "INR",
    description:
      "Clean, peaceful AC and Non-AC rooms in Varkala, Kerala surrounded by greenery, offering 4 rooms and 1 outhouse with direct phone and WhatsApp enquiry.",
    telephone: config.business.primaryPhone,
    email: config.business.email,
    image: [
      `${siteUrl}/images/homestay-exterior.jpg`,
      `${siteUrl}/images/hero-porch.png`,
      `${siteUrl}/images/room-bright.jpg`,
      `${siteUrl}/images/room-dark-floor.jpg`,
      `${siteUrl}/images/room-wood-ceiling.jpg`,
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Varkala",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "City",
      name: "Varkala",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 8.738945,
      longitude: 76.705791,
    },
    hasMap: config.business.googleMapsUrl,
    sameAs: [
      "https://share.google/0jjpRqjIb6t6FuEZL",
      config.business.googleMapsUrl,
    ],
    numberOfRooms:
      config.propertyInventory.totalRooms + config.propertyInventory.outhouses,
    amenityFeature: [
      ...(hasAc
        ? [
            {
              "@type": "LocationFeatureSpecification",
              name: "Air Conditioning",
              value: true,
            },
          ]
        : []),
      {
        "@type": "LocationFeatureSpecification",
        name: "Kitchen Facility",
        value: true,
      },
      {
        "@type": "LocationFeatureSpecification",
        name: "Garden Surroundings",
        value: true,
      },
      {
        "@type": "LocationFeatureSpecification",
        name: "Shared Guest Lounge",
        value: true,
      },
    ],
    priceRange: `₹${lowest} - ₹${highest}`,
    makesOffer: config.roomCategories
      .filter((r) => r.enabled)
      .map((room) => ({
        "@type": "Offer",
        name: `${room.name} in Varkala`,
        description: room.shortDescription,
        price: room.startingPrice,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: canonicalPageUrl,
        itemOffered: {
          "@type": "HotelRoom",
          name: `${room.name} in Varkala`,
          description: room.shortDescription,
        },
      })),
  };
}

export function buildFaqJsonLd(faqs: SeoFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  page: SeoLandingPageConfig,
  siteUrl: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Rooms in Varkala",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: page.linkLabel,
        item: `${siteUrl}${page.path}`,
      },
    ],
  };
}

/** Concise llms.txt index following llmstxt.org conventions for AI search crawlers. */
export function buildLlmsTxt(config: HomestayConfig, siteUrl: string): string {
  const lowest = getLowestActiveStartingPrice(config);
  const symbol = config.business.currencySymbol;
  const whatsappUrl = buildDirectWhatsAppUrl(config);

  const lines = [
    `# ${config.business.displayName} — Rooms in Varkala, Kerala`,
    "",
    `> ${config.business.displayName} is a calm, family-friendly homestay in Varkala, Kerala, India featuring ${config.propertyInventory.totalRooms} AC and Non-AC rooms and ${config.propertyInventory.outhouses} separate outhouse surrounded by greenery, starting from ${formatINR(lowest, symbol)} per night with direct phone and WhatsApp enquiry.`,
    "",
    "## Key Pages",
    `- [Rooms in Varkala — Main Overview](${siteUrl}/): Full property tour, live AC & Non-AC rates, gallery, and Varkala map.`,
    `- [Affordable Rooms in Varkala](${siteUrl}/affordable-rooms-in-varkala): Budget Non-AC and AC rooms in Varkala with direct host booking and zero OTA commission.`,
    `- [Family Rooms in Varkala](${siteUrl}/family-rooms-in-varkala): ${config.propertyInventory.totalRooms} rooms and ${config.propertyInventory.outhouses} private outhouse with shared guest lounge in a quiet residential setting.`,
    "",
    "## Live Room Starting Rates",
    ...config.roomCategories
      .filter((r) => r.enabled)
      .map(
        (r) =>
          `- **${r.name}**: Starting from ${formatINR(r.startingPrice, symbol)} ${r.unitLabel} (${r.availabilityStatus})`
      ),
    "",
    "## Official Profiles & Direct Contact",
    `- Location: ${config.business.locationLabel}`,
    `- Kitchen Facility: Available for guests`,
    `- Phone (Primary & WhatsApp): ${config.business.primaryPhone}`,
    `- Phone (Alternate): ${config.business.alternatePhone}`,
    `- Direct WhatsApp Enquiry: ${whatsappUrl}`,
    `- Google Business Profile: https://share.google/0jjpRqjIb6t6FuEZL`,
    `- Google Maps: ${config.business.googleMapsUrl}`,
    "",
    "## Extended Knowledge Dossier",
    `- [Full AI Context (llms-full.txt)](${siteUrl}/llms-full.txt)`,
  ];

  return `${lines.join("\n")}\n`;
}

/** Detailed factual dossier for AI assistants (ChatGPT, Gemini, Perplexity, Claude). */
export function buildLlmsFullTxt(
  config: HomestayConfig,
  siteUrl: string
): string {
  const symbol = config.business.currencySymbol;
  const whatsappUrl = buildDirectWhatsAppUrl(config);

  const roomSections = config.roomCategories
    .filter((r) => r.enabled)
    .flatMap((room) => [
      `### ${room.name}`,
      `- Category: ${room.badge}`,
      `- Starting Price: ${formatINR(room.startingPrice, symbol)} ${room.unitLabel}`,
      `- Availability: ${room.availabilityStatus}`,
      `- Description: ${room.shortDescription}`,
      `- Features: ${room.features.join("; ")}`,
      "",
    ]);

  const faqSections = SEO_LANDING_PAGE_LIST.flatMap((page) => [
    `## ${page.linkLabel} (${siteUrl}${page.path})`,
    page.heroSummary,
    "",
    ...page.highlights.map((h) => `- **${h.title}**: ${h.description}`),
    "",
    "### Frequently Asked Questions",
    ...page.faqs.flatMap((f) => [`**Q: ${f.question}**`, `A: ${f.answer}`, ""]),
  ]);

  const extraGuestCharges = config.specialCharges
    .filter((c) => c.enabled)
    .map(
      (c) =>
        `- ${c.label}: ${formatINR(c.amount, symbol)} (${c.chargeType}, ${c.note})`
    );

  const sections = [
    `# ${config.business.displayName} — Complete Property Guide (Varkala, Kerala)`,
    "",
    `Website: ${siteUrl}/`,
    `Location: ${config.business.locationLabel} (Coordinates: 8.738945, 76.705791)`,
    `Total Capacity: ${config.propertyInventory.summaryText} · Kitchen facility available`,
    "",
    "## Summary",
    config.business.locationDescription,
    config.disclaimers.pricingDisclaimer,
    "",
    "## Room Categories & Pricing",
    ...roomSections,
    ...(extraGuestCharges.length > 0
      ? ["## Additional Stay Charges", ...extraGuestCharges, ""]
      : []),
    ...faqSections,
    "## Verified Contact & Maps",
    `- Primary Phone: ${config.business.primaryPhone}`,
    `- Alternate Phone: ${config.business.alternatePhone}`,
    `- Email: ${config.business.email}`,
    `- WhatsApp Booking URL: ${whatsappUrl}`,
    `- Google Business Profile: https://share.google/0jjpRqjIb6t6FuEZL`,
    `- Google Maps: ${config.business.googleMapsUrl}`,
  ];

  return `${sections.join("\n")}\n`;
}
