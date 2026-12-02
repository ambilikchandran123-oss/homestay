"use client";

import { Phone } from "lucide-react";
import type { HomestayConfig } from "@/types/homestay";
import { formatINR, getLowestActiveStartingPrice } from "@/lib/pricing";

interface MobileStickyBarProps {
  config: HomestayConfig;
  onBookNow: () => void;
}

export function MobileStickyBar({ config, onBookNow }: MobileStickyBarProps) {
  const lowestPrice = getLowestActiveStartingPrice(config);
  const telHref = `tel:${config.business.primaryPhone.replace(/\s+/g, "")}`;

  return (
    <div
      role="region"
      aria-label="Quick mobile booking bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#153C50]/12 bg-white/96 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(13,41,54,0.12)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#123E50]/70">
            Starting from
          </p>
          <p className="truncate text-sm font-bold text-[#153C50] sm:text-base">
            {formatINR(lowestPrice, config.business.currencySymbol)}{" "}
            <span className="text-[11px] font-normal text-[#123E50]/75">
              / night
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={telHref}
            aria-label={`Call Aveariah Homestay at ${config.business.primaryPhone}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#153C50]/20 bg-[#F7F4EC] px-4 py-2.5 text-xs font-semibold text-[#153C50] transition-colors active:scale-[0.98]"
          >
            <Phone className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
            <span>Call</span>
          </a>

          <button
            type="button"
            onClick={onBookNow}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#153C50] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#123E50] active:scale-[0.98] sm:text-sm"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
