import type { Metadata } from "next";
import { notFound } from "next/navigation";
import defaultConfig from "../../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLandingMetadata,
  buildLodgingBusinessJsonLd,
  getCanonicalSiteUrl,
  SEO_LANDING_PAGE_LIST,
  SEO_LANDING_PAGES,
  serializeJsonLd,
  type SeoPageSlug,
} from "@/lib/seo-pages";
import { SeoLandingClient } from "@/components/SeoLandingClient";

export const dynamic = "force-static";
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEO_LANDING_PAGE_LIST.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = SEO_LANDING_PAGES[slug as SeoPageSlug];
  if (!page) return {};
  return buildLandingMetadata(page);
}

export default async function ProgrammaticSeoPage({ params }: PageProps) {
  const { slug } = await params;
  const page = SEO_LANDING_PAGES[slug as SeoPageSlug];
  if (!page) notFound();

  const config = defaultConfig as HomestayConfig;
  const siteUrl = getCanonicalSiteUrl();

  const lodgingJsonLd = buildLodgingBusinessJsonLd(config, siteUrl, page.path);
  const faqJsonLd = buildFaqJsonLd(page.faqs);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(page, siteUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([lodgingJsonLd, faqJsonLd, breadcrumbJsonLd]),
        }}
      />
      <SeoLandingClient page={page} initialConfig={config} />
    </>
  );
}
