"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Images, Info, Sparkles, Wind } from "lucide-react";
import type {
  GalleryMediaItem,
  HomestayConfig,
  RoomCategory,
  RoomCategoryId,
} from "@/types/homestay";
import { formatINR, getEnabledRooms } from "@/lib/pricing";
import { SEO_LANDING_PAGE_LIST } from "@/lib/seo-pages";

interface RoomBookingPricingSectionProps {
  config: HomestayConfig;
  onBookRoom: (roomCategoryId: RoomCategoryId) => void;
  onViewRoomPhotos: (room: RoomCategory) => void;
  showGuideLinks?: boolean;
}

export function RoomBookingPricingSection({
  config,
  onBookRoom,
  onViewRoomPhotos,
  showGuideLinks = true,
}: RoomBookingPricingSectionProps) {
  const rooms = getEnabledRooms(config);
  const mediaById = new Map<string, GalleryMediaItem>(
    config.media.map((m) => [m.id, m])
  );

  return (
    <section
      id="rooms"
      aria-labelledby="rooms-heading"
      className="bg-[#EFE9DA]/75 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
                Room Booking &amp; Pricing
              </span>
            </div>
            <h2
              id="rooms-heading"
              className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl lg:text-[2.75rem]"
            >
              Find Your Perfect Room
            </h2>
            <p className="mt-2.5 text-base text-[#123E50]/80">
              Choose the comfort that suits your stay.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-2xl border border-[#C9A24A]/50 bg-white px-4 py-2.5 text-xs font-semibold text-[#153C50] shadow-2xs sm:text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2F5D46]"
              aria-hidden="true"
            />
            <span>
              Total Available: {config.propertyInventory.totalRooms} Rooms &amp;{" "}
              {config.propertyInventory.outhouses} Outhouse
            </span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {rooms.map((room, idx) => {
            const cover =
              mediaById.get(room.primaryImageId) || config.media[0];
            const isAc = room.id === "ac";

            return (
              <motion.article
                key={room.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_36px_rgba(21,60,80,0.08)] ring-1 ${
                  isAc ? "ring-[#C9A24A]/65" : "ring-[#153C50]/10"
                }`}
              >
                {/* Room photo header */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE9DA]">
                  {cover ? (
                    <Image
                      src={cover.src}
                      alt={cover.alt}
                      width={cover.width}
                      height={cover.height}
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
                    />
                  ) : null}

                  <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
                        isAc
                          ? "bg-[#153C50] text-[#F7F4EC]"
                          : "bg-[#EAF1EC] text-[#2F5D46]"
                      }`}
                    >
                      {isAc ? (
                        <Sparkles
                          className="h-3.5 w-3.5 text-[#C9A24A]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{room.badge}</span>
                    </span>

                    <span className="rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-[#153C50] shadow-sm backdrop-blur-sm">
                      {room.availabilityStatus}
                    </span>
                  </div>
                </div>

                {/* Card content */}
                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-2xl font-semibold text-[#153C50] sm:text-3xl">
                      {room.name}
                    </h3>
                  </div>

                  {/* Price block */}
                  <div className="mt-3 rounded-2xl border border-[#C9A24A]/35 bg-[#F7F4EC] p-4">
                    <p className="text-xs font-semibold tracking-wider text-[#8A6A1F] uppercase">
                      Starting price
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-1.5">
                      <span className="text-3xl font-bold tracking-tight text-[#153C50] sm:text-4xl">
                        {formatINR(
                          room.startingPrice,
                          config.business.currencySymbol
                        )}
                      </span>
                      <span className="text-sm font-medium text-[#123E50]/75">
                        {room.unitLabel}
                      </span>
                    </div>
                  </div>

                  <p className="prose-pretty mt-4 text-sm leading-relaxed text-[#123E50]/85 sm:text-base">
                    {room.shortDescription}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {room.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2.5 text-sm text-[#123E50]"
                      >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EAF1EC] text-[#2F5D46]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-col gap-2.5 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onViewRoomPhotos(room)}
                      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-[#153C50]/20 bg-white px-4 py-3 text-sm font-semibold text-[#153C50] transition-colors hover:border-[#153C50] hover:bg-[#F7F4EC]"
                    >
                      <Images className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
                      <span>View Photos</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onBookRoom(room.id)}
                      className={`inline-flex min-h-12 flex-[1.4] items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-sm transition-all active:scale-[0.98] ${
                        isAc
                          ? "bg-[#C9A24A] text-[#123E50] hover:bg-[#d6b15c]"
                          : "bg-[#153C50] text-white hover:bg-[#123E50]"
                      }`}
                    >
                      <span>{room.ctaLabel}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Pricing Disclaimer */}
        <div className="mt-8 rounded-2xl border border-[#153C50]/12 bg-white/90 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#8A6A1F]"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs leading-relaxed text-[#123E50]/85 sm:text-sm">
              <p className="font-medium text-[#153C50]">
                {config.disclaimers.pricingDisclaimer}
              </p>
              <p className="text-[#123E50]/75">
                {config.disclaimers.confirmationNote}
              </p>
            </div>
          </div>
        </div>

        {showGuideLinks ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {SEO_LANDING_PAGE_LIST.map((page) => (
              <Link
                key={page.slug}
                href={page.path}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-[#153C50]/12 bg-white p-4 shadow-2xs transition-colors hover:border-[#C9A24A]"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-wider text-[#8A6A1F] uppercase">
                    {page.eyebrow}
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-semibold text-[#153C50] group-hover:text-[#8A6A1F]">
                    {page.linkLabel}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#123E50]/75">
                    {page.shortDescForLinks}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#8A6A1F] transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
