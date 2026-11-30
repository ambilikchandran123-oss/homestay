"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type {
  GalleryMediaItem,
  HomestayConfig,
  RoomCategoryId,
} from "@/types/homestay";

interface RoomGallerySectionProps {
  config: HomestayConfig;
  onOpenLightbox: (imageId: string, scopedIds?: string[]) => void;
  onBookRoom: (roomCategoryId: RoomCategoryId) => void;
}

export function RoomGallerySection({
  config,
  onOpenLightbox,
  onBookRoom,
}: RoomGallerySectionProps) {
  const roomPhotos = config.media.filter(
    (item) => item.visible && item.category === "room"
  );

  const [selectedTag, setSelectedTag] = useState<string>("all");
  const carouselRef = useRef<HTMLDivElement>(null);

  const tags = [
    { id: "all", label: "All Room Photos" },
    ...roomPhotos.map((p) => ({ id: p.id, label: p.title })),
  ];

  const displayedPhotos =
    selectedTag === "all"
      ? roomPhotos
      : roomPhotos.filter((p) => p.id === selectedTag);

  const scopedIds = roomPhotos.map((p) => p.id);

  const scrollCarousel = (direction: "prev" | "next") => {
    const el = carouselRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.85;
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="gallery"
      aria-labelledby="room-gallery-heading"
      className="bg-[#F7F4EC] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
                Real Property Photos
              </span>
            </div>
            <h2
              id="room-gallery-heading"
              className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl"
            >
              Inside Our Rooms &amp; Lounge
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#123E50]/80 sm:text-base">
              Browse authentic photographs of our Bright Room, Dark Floor Room,
              Wooden Ceiling Room, and shared sitting area. Tap any photo to
              view full screen.
            </p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollCarousel("prev")}
              aria-label="Scroll room gallery left"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#153C50]/20 bg-white text-[#153C50] transition-colors hover:border-[#C9A24A]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel("next")}
              aria-label="Scroll room gallery right"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#153C50]/20 bg-white text-[#153C50] transition-colors hover:border-[#C9A24A]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div
          role="group"
          aria-label="Filter rooms"
          className="mt-6 flex gap-2 overflow-x-auto pb-2"
        >
          {tags.map((tag) => {
            const active = selectedTag === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTag(tag.id)}
                className={`min-h-10 shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-[#153C50] text-white"
                    : "border border-[#153C50]/15 bg-white text-[#123E50] hover:bg-[#EFE9DA]"
                }`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>

        {/* Mobile swipeable carousel + Desktop clean grid */}
        <div
          ref={carouselRef}
          className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4"
        >
          {displayedPhotos.map((photo: GalleryMediaItem) => (
            <article
              key={photo.id}
              className="flex w-[84vw] max-w-sm shrink-0 snap-center flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_rgba(21,60,80,0.07)] ring-1 ring-[#153C50]/10 sm:w-auto sm:max-w-none"
            >
              <button
                type="button"
                onClick={() => onOpenLightbox(photo.id, scopedIds)}
                aria-label={`View ${photo.title} in full screen`}
                className="group relative aspect-[3/4] w-full overflow-hidden bg-[#EFE9DA]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  sizes="(max-width: 640px) 84vw, (max-width: 1024px) 48vw, 24vw"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#0D2936]/80 px-2.5 py-1 text-[11px] font-semibold text-[#F7F4EC] backdrop-blur-sm">
                  {photo.subtitle}
                </span>
                <span className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#153C50] shadow-sm">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#153C50]">
                    {photo.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#123E50]/80 sm:text-sm">
                    {photo.caption}
                  </p>
                </div>

                {photo.recommendedCategory ? (
                  <button
                    type="button"
                    onClick={() => onBookRoom(photo.recommendedCategory!)}
                    className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-full border border-[#153C50]/15 bg-[#F7F4EC] px-3 py-2 text-xs font-semibold text-[#153C50] transition-colors hover:border-[#C9A24A] hover:bg-[#EFE9DA]"
                  >
                    Enquire for{" "}
                    {photo.recommendedCategory === "ac" ? "AC" : "Non-AC"} Stay
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        <p className="mt-2 text-center text-xs text-[#123E50]/65 sm:hidden">
          Swipe horizontally to browse all room photos · Tap any photo to zoom
        </p>
      </div>
    </section>
  );
}
