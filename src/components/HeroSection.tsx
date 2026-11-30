"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  DoorOpen,
  Leaf,
  Phone,
  Sparkles,
  Waves,
} from "lucide-react";
import type { HomestayConfig } from "@/types/homestay";
import { formatINR, getLowestActiveStartingPrice } from "@/lib/pricing";

interface HeroSectionProps {
  config: HomestayConfig;
  onBookStay: () => void;
}

export function HeroSection({ config, onBookStay }: HeroSectionProps) {
  const lowestPrice = getLowestActiveStartingPrice(config);
  const { totalRooms, outhouses } = config.propertyInventory;
  const telHref = `tel:${config.business.primaryPhone.replace(/\s+/g, "")}`;

  const highlights = [
    {
      icon: DoorOpen,
      label: `${totalRooms} Rooms & ${outhouses} Outhouse`,
    },
    { icon: Waves, label: "Tranquil" },
    { icon: Leaf, label: "Garden Surrounded" },
    { icon: Sparkles, label: "Warm Hospitality" },
  ];

  return (
    <section
      id="top"
      aria-label="Aveairah Homestay introduction"
      className="relative isolate overflow-hidden bg-[#123E50]"
    >
      <div className="relative flex min-h-[76svh] items-end pb-12 pt-16 sm:min-h-[78svh] sm:items-center sm:py-24 lg:min-h-[82svh]">
        <Image
          src="/images/hero-porch.png"
          alt="Warm evening view of Aveairah Homestay veranda, courtyard lights, and garden blooms in Kerala"
          width={1914}
          height={822}
          priority
          fetchPriority="high"
          sizes="100vw"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_48%] sm:object-center"
        />

        {/* High-contrast gradient scrim for crisp mobile and desktop typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0D2936]/95 via-[#123E50]/75 to-[#123E50]/25 sm:bg-gradient-to-r sm:from-[#0D2936]/94 sm:via-[#123E50]/78 sm:to-[#123E50]/18"
        />

        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl text-white"
          >
            <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Peaceful Stay in Kerala
            </h1>

            <p className="prose-pretty mt-4 max-w-md text-base leading-relaxed text-[#F7F4EC]/90 sm:mt-5 sm:text-lg">
              Experience comfort, peaceful surroundings, and warm hospitality at
              Aveairah Homestay.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#rooms"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C9A24A] px-6 py-3.5 text-sm font-semibold text-[#123E50] shadow-md transition-all hover:bg-[#d6b15c] active:scale-[0.98]"
              >
                <span>Explore Our Rooms</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onBookStay}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 active:scale-[0.98]"
              >
                <span>Book Your Stay</span>
              </button>

              <a
                href={telHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C9A24A]/65 bg-[#0D2936]/75 px-5 py-3.5 text-sm font-semibold text-[#F7F4EC] backdrop-blur-sm transition-all hover:bg-[#153C50] active:scale-[0.98]"
              >
                <Phone className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                <span>Call Now</span>
              </a>
            </div>

            <p className="mt-4 text-xs font-medium text-[#F7F4EC]/85">
              Rooms starting from{" "}
              <strong className="font-semibold text-[#C9A24A]">
                {formatINR(lowestPrice, config.business.currencySymbol)} / night
              </strong>{" "}
              · {totalRooms} rooms &amp; {outhouses} outhouse available
            </p>
          </motion.div>
        </div>
      </div>

      {/* Property highlights ribbon */}
      <div className="border-t border-white/10 bg-[#F7F4EC]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-[#C9A24A]/25 px-2 sm:grid-cols-4 sm:divide-y-0 sm:px-6">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-2 px-3 py-4 text-center sm:py-5"
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-[#8A6A1F]"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold tracking-wide text-[#153C50] sm:text-sm">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
