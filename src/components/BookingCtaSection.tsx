"use client";

import Image from "next/image";
import { CalendarCheck2, MessageCircle, Phone } from "lucide-react";
import type { HomestayConfig } from "@/types/homestay";
import { buildDirectWhatsAppUrl } from "@/lib/pricing";

interface BookingCtaSectionProps {
  config: HomestayConfig;
  onCheckAvailability: () => void;
}

export function BookingCtaSection({
  config,
  onCheckAvailability,
}: BookingCtaSectionProps) {
  const whatsappUrl = buildDirectWhatsAppUrl(config);
  const telHref = `tel:${config.business.primaryPhone.replace(/\s+/g, "")}`;

  return (
    <section
      aria-labelledby="booking-cta-heading"
      className="relative isolate overflow-hidden bg-[#153C50] py-16 text-white sm:py-24"
    >
      <Image
        src="/images/homestay-exterior.jpg"
        alt="Aveairah Homestay surrounded by palm trees in Kerala"
        width={1024}
        height={768}
        loading="lazy"
        sizes="100vw"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0D2936]/92 via-[#153C50]/85 to-[#123E50]/90"
      />

      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="text-xs font-bold tracking-[0.22em] text-[#C9A24A] uppercase">
          Direct Booking Enquiry
        </p>

        <h2
          id="booking-cta-heading"
          className="mt-3 font-serif text-3xl font-semibold leading-tight text-white sm:text-5xl"
        >
          Make Your Kerala Stay Memorable
        </h2>

        <p className="prose-pretty mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#F7F4EC]/90 sm:text-lg">
          Planning your visit? Choose your preferred room and contact us to
          check availability and the best rate for your dates.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={onCheckAvailability}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C9A24A] px-7 py-3.5 text-sm font-semibold text-[#123E50] shadow-md transition-all hover:bg-[#d6b15c] active:scale-[0.98]"
          >
            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
            <span>Check Room Availability</span>
          </button>

          <a
            href={telHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#153C50] shadow-md transition-all hover:bg-[#F7F4EC] active:scale-[0.98]"
          >
            <Phone className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
            <span>Call {config.business.primaryPhone}</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <MessageCircle className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
            <span>WhatsApp Us</span>
          </a>
        </div>
      </div>
    </section>
  );
}
