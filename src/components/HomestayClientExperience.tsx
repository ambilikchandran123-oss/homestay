"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import type {
  HomestayConfig,
  RoomCategory,
  RoomCategoryId,
} from "@/types/homestay";
import { getEnabledRooms } from "@/lib/pricing";
import {
  buildFreshRemoteConfigUrl,
  getConfigTimestampMs,
  isValidHomestayConfig,
  readPublishedConfigCache,
} from "@/lib/config-validation";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { WelcomeSection } from "@/components/WelcomeSection";
import { RoomBookingPricingSection } from "@/components/RoomBookingPricingSection";
import { RoomGallerySection } from "@/components/RoomGallerySection";
import { NatureGardenSection } from "@/components/NatureGardenSection";
import { AboutSection } from "@/components/AboutSection";
import { WhyStaySection } from "@/components/WhyStaySection";
import { BookingCtaSection } from "@/components/BookingCtaSection";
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
  const [config, setConfig] = useState<HomestayConfig>(initialConfig);
  const defaultRoomId: RoomCategoryId =
    getEnabledRooms(config)[0]?.id || "non-ac";
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] =
    useState<RoomCategoryId>(defaultRoomId);
  const [lightboxState, setLightboxState] = useState<{
    activeId: string | null;
    scopedIds?: string[];
  }>({ activeId: null });

  useEffect(() => {
    let cancelled = false;
    let lastSyncAt = 0;

    async function syncLiveConfig(force = false) {
      const now = Date.now();
      if (!force && now - lastSyncAt < 5000) return;
      lastSyncAt = now;

      // Immediately show rates just published from /admin in this browser
      // while GitHub edge caches propagate to all visitors.
      const localCached = readPublishedConfigCache(initialConfig);
      if (!cancelled && localCached) {
        setConfig((prev) =>
          getConfigTimestampMs(localCached) > getConfigTimestampMs(prev)
            ? localCached
            : prev
        );
      }

      try {
        const res = await fetch(buildFreshRemoteConfigUrl(), {
          cache: "no-store",
        });
        if (!res.ok) return;
        const remote = (await res.json()) as unknown;
        if (!cancelled && isValidHomestayConfig(remote, initialConfig)) {
          setConfig((prev) =>
            getConfigTimestampMs(remote) >= getConfigTimestampMs(prev)
              ? remote
              : prev
          );
        }
      } catch {
        // Keep bundled configuration when offline or unreachable.
      }
    }

    void syncLiveConfig(true);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void syncLiveConfig(false);
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [initialConfig]);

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

        {/* 10 & 11. Location, Google Map, Contact details & Enquiry form */}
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
