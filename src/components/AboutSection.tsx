"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Expand } from "lucide-react";
import type { GalleryMediaItem, PropertyInventory } from "@/types/homestay";

interface AboutSectionProps {
  livingPhoto: GalleryMediaItem;
  inventory: PropertyInventory;
  onOpenLightbox: (imageId: string) => void;
}

export function AboutSection({
  livingPhoto,
  inventory,
  onOpenLightbox,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-[#F7F4EC] py-14 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="order-2 lg:order-1 lg:col-span-6"
        >
          <button
            type="button"
            onClick={() => onOpenLightbox(livingPhoto.id)}
            aria-label={`View full-screen photo: ${livingPhoto.title}`}
            className="group relative mx-auto block w-full max-w-lg overflow-hidden rounded-3xl bg-[#EFE9DA] shadow-[0_14px_40px_rgba(21,60,80,0.09)]"
          >
            <div className="aspect-[4/5] w-full">
              <Image
                src={livingPhoto.src}
                alt={livingPhoto.alt}
                width={livingPhoto.width}
                height={livingPhoto.height}
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D2936]/80 via-[#0D2936]/25 to-transparent p-4 text-left text-white">
              <p className="text-sm font-semibold">{livingPhoto.title}</p>
              <p className="text-xs text-white/85">{livingPhoto.caption}</p>
            </div>

            <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#153C50] shadow-sm">
              <Expand className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="order-1 lg:order-2 lg:col-span-6"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
              About Us
            </span>
          </div>

          <h2
            id="about-heading"
            className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl lg:text-[2.75rem]"
          >
            Hospitality That Feels Like Home
          </h2>

          <div className="prose-pretty mt-4 space-y-4 text-base leading-relaxed text-[#123E50]/85">
            <p>
              Aveariah is a cozy homestay that offers a calm, family-friendly
              stay with clean, comfortable rooms, kitchen facility available,
              and a warm, welcoming atmosphere.
            </p>
            <p>
              Surrounded by greenery and flowering garden plants in a peaceful
              Varkala neighbourhood in Kerala, the homestay is thoughtfully kept
              so guests can rest comfortably whether travelling solo, as a
              couple, or with family.
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#153C50]/10 bg-white p-4 sm:p-5">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-[#8A6A1F] uppercase">
                Setting
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#153C50]">
                Calm, green neighbourhood
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-[#8A6A1F] uppercase">
                Accommodation
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#153C50]">
                {inventory.totalRooms} rooms &amp; {inventory.outhouses}{" "}
                outhouse (AC &amp; Non-AC)
              </dd>
            </div>
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
