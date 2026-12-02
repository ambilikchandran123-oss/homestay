"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import type {
  HomestayConfig,
  RoomCategory,
  RoomCategoryId,
} from "@/types/homestay";
import { getEnabledRooms } from "@/lib/pricing";
import { MAIN_PAGE_FAQS } from "@/lib/seo-pages";
import { useLiveHomestayConfig } from "@/hooks/useLiveHomestayConfig";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { WelcomeSection } from "@/components/WelcomeSection";
import { RoomBookingPricingSection } from "@/components/RoomBookingPricingSection";
import { RoomGallerySection } from "@/components/RoomGallerySection";
import { NatureGardenSection } from "@/components/NatureGardenSection";
import { AboutSection } from "@/components/AboutSection";
import { WhyStaySection } from "@/components/WhyStaySection";
import { BookingCtaSection } from "@/components/BookingCtaSection";
import { FaqAccordionSection } from "@/components/FaqAccordionSection";
import { LocationContactSection } from "@/components/LocationContactSection";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { BookingModal } from "@/components/BookingModal";
import { LightboxModal } from "@/components/LightboxModal";

interface HomestayClientExperienceProps {
  config: HomestayConfig;
}

export function HomestayClientExperience({
  config: initialConfig,
}: HomestayClientExperienceProps) {
  const config = useLiveHomestayConfig(initialConfig);
  const defaultRoomId: RoomCategoryId =
    getEnabledRooms(config)[0]?.id || "non-ac";
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] =
    useState<RoomCategoryId>(defaultRoomId);
  const [lightboxState, setLightboxState] = useState<{
    activeId: string | null;
    scopedIds?: string[];
  }>({ activeId: null });

  const visibleMedia = config.media.filter((item) => item.visible);

  const exteriorPhoto =
    config.media.find((m) => m.id === "homestay-exterior") || config.media[0];
  const livingPhoto =
    config.media.find((m) => m.id === "living-area") || config.media[0];

  const openBooking = (roomCategoryId?: RoomCategoryId) => {
    setSelectedRoomId(roomCategoryId || defaultRoomId);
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

  const lightboxItems = lightboxState.scopedIds
    ? visibleMedia.filter((m) => lightboxState.scopedIds!.includes(m.id))
    : visibleMedia;

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-full bg-[#153C50] px-4 py-2 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* 1. Navigation */}
      <SiteHeader config={config} onBookStay={() => openBooking()} />

      <main id="main-content" tabIndex={-1}>
        {/* 2. Hero section */}
        <HeroSection config={config} onBookStay={() => openBooking()} />

        {/* 3. Welcome / introduction */}
        <WelcomeSection
          exteriorPhoto={exteriorPhoto}
          inventory={config.propertyInventory}
          onOpenLightbox={(id) => openLightbox(id)}
        />

        {/* 4. Room booking and pricing */}
        <RoomBookingPricingSection
          config={config}
          onBookRoom={(id) => openBooking(id)}
          onViewRoomPhotos={handleViewRoomPhotos}
        />

        {/* 5. Room gallery */}
        <RoomGallerySection
          config={config}
          onOpenLightbox={openLightbox}
          onBookRoom={(id) => openBooking(id)}
        />

        {/* 6. Nature and garden section */}
        <NatureGardenSection config={config} onOpenLightbox={openLightbox} />

        {/* 7. About the homestay */}
        <AboutSection
          livingPhoto={livingPhoto}
          inventory={config.propertyInventory}
          onOpenLightbox={(id) => openLightbox(id)}
        />

        {/* 8. Why stay with us */}
        <WhyStaySection inventory={config.propertyInventory} />

        {/* 9. Booking enquiry CTA section */}
        <BookingCtaSection
          config={config}
          onCheckAvailability={() => openBooking()}
        />

        {/* 10. Varkala Rooms FAQ Section */}
        <FaqAccordionSection
          heading="Rooms in Varkala — Frequently Asked Questions"
          headingId="main-faq-heading"
          faqs={MAIN_PAGE_FAQS}
        />

        {/* 11 & 12. Location, Google Map, Contact details & Enquiry form */}
        <LocationContactSection config={config} />
      </main>

      {/* 12. Footer */}
      <SiteFooter config={config} onBookRoom={openBooking} />

      {/* Sticky Mobile Booking Bar */}
      <MobileStickyBar config={config} onBookNow={() => openBooking()} />

      {/* Modals */}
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
