"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Expand,
  Home,
  MessageCircle,
  Phone,
} from "lucide-react";
import { MotionConfig } from "framer-motion";
import type { HomestayConfig, RoomCategory, RoomCategoryId } from "@/types/homestay";
import {
  buildDirectWhatsAppUrl,
  formatINR,
  getLowestActiveStartingPrice,
} from "@/lib/pricing";
import {
  SEO_LANDING_PAGE_LIST,
  type SeoLandingPageConfig,
} from "@/lib/seo-pages";
import { useLiveHomestayConfig } from "@/hooks/useLiveHomestayConfig";
import { SiteHeader } from "@/components/SiteHeader";
import { RoomBookingPricingSection } from "@/components/RoomBookingPricingSection";
import { FaqAccordionSection } from "@/components/FaqAccordionSection";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { BookingModal } from "@/components/BookingModal";
import { LightboxModal } from "@/components/LightboxModal";

interface SeoLandingClientProps {
  page: SeoLandingPageConfig;
  initialConfig: HomestayConfig;
}

export function SeoLandingClient({
  page,
  initialConfig,
}: SeoLandingClientProps) {
  const config = useLiveHomestayConfig(initialConfig);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<RoomCategoryId>(
    page.primaryRoomId
  );
  const [lightboxState, setLightboxState] = useState<{
    activeId: string | null;
    scopedIds?: string[];
  }>({ activeId: null });

  const visibleMedia = config.media.filter((item) => item.visible);
  const heroMedia =
    config.media.find((m) => m.id === page.heroImageId) || config.media[0];
  const showcasePhotos = page.secondaryImageIds
    .map((id) => config.media.find((m) => m.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const lowestPrice = getLowestActiveStartingPrice(config);
  const telHref = `tel:${config.business.primaryPhone.replace(/\s+/g, "")}`;
  const whatsappUrl = buildDirectWhatsAppUrl(
    config,
    `Hello Aveariah Homestay! I am looking for ${page.linkLabel.toLowerCase()} and would like to check room availability.`
  );

  const openBooking = (roomCategoryId?: RoomCategoryId) => {
    setSelectedRoomId(roomCategoryId || page.primaryRoomId);
    setBookingOpen(true);
  };

  const openLightbox = (imageId: string, scopedIds?: string[]) => {
    setLightboxState({ activeId: imageId, scopedIds });
  };

  const handleViewRoomPhotos = (room: RoomCategory) => {
    const validIds = room.imageIds.filter((id) =>
      visibleMedia.some((m) => m.id === id)
    );
    const firstId = validIds[0] || visibleMedia[0]?.id;
    if (firstId) {
      openLightbox(firstId, validIds.length > 0 ? validIds : undefined);
    }
  };

  const siblingPages = SEO_LANDING_PAGE_LIST.filter(
    (other) => other.slug !== page.slug
  );
  const lightboxItems = lightboxState.scopedIds
    ? visibleMedia.filter((m) => lightboxState.scopedIds!.includes(m.id))
    : visibleMedia;

  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader
        config={config}
        onBookStay={() => openBooking()}
        isSubpage
      />

      <main id="main-content" tabIndex={-1}>
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#0E2730] text-white">
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <nav
                aria-label="Breadcrumb"
                className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#F7F4EC]/75"
              >
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 font-medium hover:text-[#C9A24A]"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rooms in Varkala</span>
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#C9A24A]">
                  {page.linkLabel}
                </span>
              </nav>

              <p className="text-xs font-bold tracking-[0.2em] text-[#C9A24A] uppercase">
                {page.eyebrow}
              </p>

              <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-white sm:text-5xl">
                {page.h1}
              </h1>

              <p className="prose-pretty mt-3.5 max-w-2xl text-sm leading-relaxed text-[#F7F4EC]/90 sm:text-base">
                {page.heroSummary}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => openBooking(page.primaryRoomId)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C9A24A] px-6 py-3 text-sm font-semibold text-[#123E50] shadow-md transition-colors hover:bg-[#d6b15c]"
                >
                  <span>Check Room Availability</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={telHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#153C50] transition-colors hover:bg-[#F7F4EC]"
                >
                  <Phone className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
                  <span>Call Now</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#C9A24A]"
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </a>
              </div>

              <p className="mt-4 text-xs font-medium text-[#F7F4EC]/80">
                Rooms from{" "}
                <strong className="text-[#C9A24A]">
                  {formatINR(lowestPrice, config.business.currencySymbol)} / night
                </strong>{" "}
                · {config.propertyInventory.totalRooms} rooms &amp;{" "}
                {config.propertyInventory.outhouses} outhouse · Varkala, Kerala
              </p>
            </div>

            {heroMedia ? (
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() => openLightbox(heroMedia.id)}
                  aria-label={`View full photo: ${heroMedia.title}`}
                  className="group relative block w-full overflow-hidden rounded-3xl border border-white/15 bg-[#153C50] shadow-xl"
                >
                  <div className="aspect-[4/3] w-full">
                    <Image
                      src={heroMedia.src}
                      alt={heroMedia.alt}
                      width={heroMedia.width}
                      height={heroMedia.height}
                      priority
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D2936]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                    <Expand
                      className="h-3.5 w-3.5 text-[#C9A24A]"
                      aria-hidden="true"
                    />
                    <span>View Photo</span>
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* Key Value Highlights */}
        <section
          aria-labelledby="landing-highlights-heading"
          className="border-b border-[#153C50]/10 bg-white py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2
              id="landing-highlights-heading"
              className="font-serif text-2xl font-semibold text-[#153C50] sm:text-3xl"
            >
              {page.highlightsHeading}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {page.highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#153C50]/10 bg-[#F7F4EC]/75 p-5"
                >
                  <CheckCircle2
                    className="h-5 w-5 text-[#2F5D46]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 font-serif text-lg font-semibold text-[#153C50]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#123E50]/80 sm:text-sm">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Pricing & Room Comparison */}
        <RoomBookingPricingSection
          config={config}
          onBookRoom={openBooking}
          onViewRoomPhotos={handleViewRoomPhotos}
          showGuideLinks={false}
        />

        {/* Editorial Copy + Property Photos */}
        <section
          aria-labelledby="landing-story-heading"
          className="bg-[#F7F4EC] py-14 sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
                <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
                  Varkala, Kerala
                </span>
              </div>
              <h2
                id="landing-story-heading"
                className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl"
              >
                {page.introHeading}
              </h2>
              <div className="prose-pretty mt-4 space-y-4 text-sm leading-relaxed text-[#123E50]/85 sm:text-base">
                {page.introParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/#contact"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#153C50] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123E50]"
                >
                  <span>View Map &amp; Send Quick Enquiry</span>
                  <ArrowRight className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-6">
              {showcasePhotos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightbox(item.id)}
                  aria-label={`View photo: ${item.title}`}
                  className="group relative overflow-hidden rounded-2xl bg-[#EFE9DA] shadow-sm"
                >
                  <div className="aspect-[3/4] w-full">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      sizes="(max-width: 640px) 48vw, 220px"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D2936]/80 to-transparent p-2.5 text-left text-white">
                    <p className="truncate text-xs font-semibold">{item.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <FaqAccordionSection
          heading={`${page.linkLabel} — Frequently Asked Questions`}
          headingId="landing-faq-heading"
          faqs={page.faqs}
        />

        {/* Internal Cross-Links Between All 3 SEO Pages */}
        <section
          aria-labelledby="more-varkala-stays-heading"
          className="border-t border-[#153C50]/10 bg-[#F7F4EC] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2
              id="more-varkala-stays-heading"
              className="font-serif text-2xl font-semibold text-[#153C50] sm:text-3xl"
            >
              Explore More Options at Aveariah Homestay, Varkala
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Link
                href="/"
                className="group rounded-2xl border border-[#153C50]/12 bg-white p-5 transition-colors hover:border-[#C9A24A]"
              >
                <p className="text-xs font-bold tracking-wider text-[#8A6A1F] uppercase">
                  Main Homestay Overview
                </p>
                <p className="mt-1.5 font-serif text-xl font-semibold text-[#153C50] group-hover:text-[#8A6A1F]">
                  Rooms in Varkala — Full Photo Tour &amp; Map
                </p>
                <p className="mt-1 text-xs text-[#123E50]/75 sm:text-sm">
                  Explore all 4 rooms, 1 outhouse, garden photography, and Google
                  Maps location in Varkala.
                </p>
              </Link>

              {siblingPages.map((other) => (
                <Link
                  key={other.slug}
                  href={other.path}
                  className="group rounded-2xl border border-[#153C50]/12 bg-white p-5 transition-colors hover:border-[#C9A24A]"
                >
                  <p className="text-xs font-bold tracking-wider text-[#8A6A1F] uppercase">
                    {other.eyebrow}
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-semibold text-[#153C50] group-hover:text-[#8A6A1F]">
                    {other.linkLabel}
                  </p>
                  <p className="mt-1 text-xs text-[#123E50]/75 sm:text-sm">
                    {other.shortDescForLinks}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter config={config} onBookRoom={openBooking} isSubpage />
      <MobileStickyBar
        config={config}
        onBookNow={() => openBooking(page.primaryRoomId)}
      />

      <BookingModal
        config={config}
        isOpen={bookingOpen}
        roomCategoryId={selectedRoomId}
        onChangeRoomCategory={setSelectedRoomId}
        onClose={() => setBookingOpen(false)}
      />

      <LightboxModal
        items={lightboxItems}
        activeId={lightboxState.activeId}
        onClose={() => setLightboxState({ activeId: null })}
        onSelectId={(id) =>
          setLightboxState((prev) => ({ ...prev, activeId: id }))
        }
      />
    </MotionConfig>
  );
}
