"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Expand, Trees } from "lucide-react";
import type { GalleryMediaItem, HomestayConfig } from "@/types/homestay";

interface NatureGardenSectionProps {
  config: HomestayConfig;
  onOpenLightbox: (imageId: string, scopedIds?: string[]) => void;
}

export function NatureGardenSection({
  config,
  onOpenLightbox,
}: NatureGardenSectionProps) {
  const naturePhotos = config.media.filter(
    (m) => m.visible && m.category === "nature"
  );
  const pathway = naturePhotos.find((m) => m.id === "garden-pathway") || naturePhotos[0];
  const blooms = naturePhotos.filter((m) => m.id !== pathway?.id);
  const scopedIds = naturePhotos.map((m) => m.id);

  return (
    <section
      aria-labelledby="nature-heading"
      className="border-t border-[#153C50]/10 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Editorial copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-4"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#EAF1EC] px-3 py-1.5 text-xs font-semibold text-[#2F5D46]">
              <Trees className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kerala Greenery</span>
            </div>

            <h2
              id="nature-heading"
              className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl"
            >
              A Little Closer to Nature
            </h2>

            <p className="prose-pretty mt-4 text-base leading-relaxed text-[#123E50]/85">
              Enjoy the greenery, garden surroundings, and calm atmosphere that
              make your stay feel relaxed and refreshing.
            </p>

            {naturePhotos.length > 0 ? (
              <button
                type="button"
                onClick={() => onOpenLightbox(naturePhotos[0].id, scopedIds)}
                className="mt-6 inline-flex min-h-11 items-center gap-2 border-b-2 border-[#C9A24A] pb-1 text-sm font-semibold text-[#153C50] transition-colors hover:text-[#8A6A1F]"
              >
                <span>Open Garden Gallery</span>
                <span aria-hidden="true">→</span>
              </button>
            ) : null}
          </motion.div>

          {/* Visual travel story photo grid */}
          <div className="grid gap-4 sm:grid-cols-12 lg:col-span-8">
            {pathway ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5 }}
                className="sm:col-span-7"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(pathway.id, scopedIds)}
                  aria-label={`View full-screen photo: ${pathway.title}`}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl bg-[#EFE9DA] shadow-[0_10px_28px_rgba(21,60,80,0.08)]"
                >
                  <div className="aspect-[3/4] w-full">
                    <Image
                      src={pathway.src}
                      alt={pathway.alt}
                      width={pathway.width}
                      height={pathway.height}
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, 42vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D2936]/80 via-[#0D2936]/30 to-transparent p-4 text-left text-white">
                    <p className="text-sm font-semibold">{pathway.title}</p>
                    <p className="text-xs text-white/85">{pathway.subtitle}</p>
                  </div>
                  <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#153C50] shadow-sm">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </motion.div>
            ) : null}

            <div className="grid gap-4 sm:col-span-5">
              {blooms.map((item: GalleryMediaItem, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(item.id, scopedIds)}
                    aria-label={`View full-screen photo: ${item.title}`}
                    className="group relative block w-full overflow-hidden rounded-2xl bg-[#EFE9DA] shadow-[0_10px_28px_rgba(21,60,80,0.08)]"
                  >
                    <div className="aspect-[3/2] w-full">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, 28vw"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D2936]/80 to-transparent p-3 text-left text-white">
                      <p className="text-xs font-semibold sm:text-sm">
                        {item.title}
                      </p>
                    </div>
                    <span className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#153C50] shadow-sm">
                      <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
