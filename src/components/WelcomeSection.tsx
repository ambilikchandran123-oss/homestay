"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, BedDouble, Expand, Home } from "lucide-react";
import type { GalleryMediaItem, PropertyInventory } from "@/types/homestay";

interface WelcomeSectionProps {
  exteriorPhoto: GalleryMediaItem;
  inventory: PropertyInventory;
  onOpenLightbox: (imageId: string) => void;
}

export function WelcomeSection({
  exteriorPhoto,
  inventory,
  onOpenLightbox,
}: WelcomeSectionProps) {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="border-t border-[#153C50]/10 bg-[#F7F4EC] py-14 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
              Welcome
            </span>
          </div>

          <h2
            id="welcome-heading"
            className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl lg:text-[2.75rem]"
          >
            Welcome to Aveariah Homestay
          </h2>

          <p className="prose-pretty mt-4 max-w-prose text-base leading-relaxed text-[#123E50]/85">
            A peaceful and comfortable place to relax, unwind, and enjoy a
            welcoming stay in Varkala, Kerala. Aveariah Homestay offers a homely
            atmosphere with comfortable rooms, kitchen facility available, and
            greenery surrounding the property.
          </p>

          {/* Verified Property Capacity */}
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#153C50]/10 bg-white p-3.5 shadow-2xs">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#8A6A1F]">
                <BedDouble className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Total Rooms</span>
              </dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-[#153C50]">
                {inventory.totalRooms} Rooms
              </dd>
            </div>

            <div className="rounded-2xl border border-[#153C50]/10 bg-white p-3.5 shadow-2xs">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#8A6A1F]">
                <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Separate Unit</span>
              </dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-[#153C50]">
                {inventory.outhouses} Outhouse
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a
              href="#rooms"
              className="inline-flex min-h-11 items-center gap-2 border-b-2 border-[#C9A24A] pb-1 text-sm font-semibold text-[#153C50] transition-colors hover:text-[#8A6A1F]"
            >
              <span>Compare AC &amp; Non-AC Rooms</span>
              <ArrowRight className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="lg:col-span-7"
        >
          <button
            type="button"
            onClick={() => onOpenLightbox(exteriorPhoto.id)}
            aria-label={`View full-screen photo: ${exteriorPhoto.title}`}
            className="group relative block w-full overflow-hidden rounded-2xl bg-[#EFE9DA] shadow-[0_12px_36px_rgba(21,60,80,0.08)]"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <Image
                src={exteriorPhoto.src}
                alt={exteriorPhoto.alt}
                width={exteriorPhoto.width}
                height={exteriorPhoto.height}
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D2936]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <Expand className="h-3.5 w-3.5 text-[#C9A24A]" aria-hidden="true" />
              <span>View Property</span>
            </span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
