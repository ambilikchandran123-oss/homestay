"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import type { HomestayConfig } from "@/types/homestay";
import { buildDirectWhatsAppUrl } from "@/lib/pricing";

interface SiteHeaderProps {
  config: HomestayConfig;
  onBookStay: () => void;
  isSubpage?: boolean;
}

const NAV_ITEMS = [
  { href: "#top", label: "Home" },
  { href: "#rooms", label: "Rooms" },
  { href: "#gallery", label: "Gallery" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader({
  config,
  onBookStay,
  isSubpage = false,
}: SiteHeaderProps) {
  const resolveNavHref = (hash: string) =>
    isSubpage ? (hash === "#top" ? "/" : `/${hash}`) : hash;
  const drawerRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  };

  const openDrawer = async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;

    if (!drawer.open) {
      drawer.showModal();
    }

    if (
      typeof CSS !== "undefined" &&
      !CSS.supports("scroll-initial-target", "nearest")
    ) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
    }

    scroller.scrollTo({ left: 0, behavior: "auto" });
  };

  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(window.innerWidth, 320);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          setDrawerOpen(false);
        } else if (entry.intersectionRatio >= 0.99) {
          setDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );

    observer.observe(sheet);

    let cleanupScrollListener: (() => void) | undefined;
    if (
      typeof CSS !== "undefined" &&
      !CSS.supports("animation-timeline: scroll()")
    ) {
      const onScroll = () => {
        const width = sheet.offsetWidth || 1;
        const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      };
      scroller.addEventListener("scroll", onScroll, { passive: true });
      cleanupScrollListener = () =>
        scroller.removeEventListener("scroll", onScroll);
    }

    const onCancel = (event: Event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    };

    const onBackdropClick = (event: MouseEvent) => {
      if (!sheet.contains(event.target as Node)) {
        closeDrawer();
      }
    };

    drawer.addEventListener("cancel", onCancel);
    drawer.addEventListener("click", onBackdropClick);

    return () => {
      observer.disconnect();
      cleanupScrollListener?.();
      drawer.removeEventListener("cancel", onCancel);
      drawer.removeEventListener("click", onBackdropClick);
    };
  }, []);

  const whatsappUrl = buildDirectWhatsAppUrl(config);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#153C50]/10 bg-[#F7F4EC]/95 backdrop-blur-md">
        <div className="mx-auto grid h-[70px] max-w-6xl grid-cols-[44px_1fr_44px] items-center gap-2 px-3.5 sm:h-22 sm:px-6 md:flex md:justify-between md:gap-3">
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#153C50]/15 bg-white/80 text-[#153C50] transition-colors hover:bg-white"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <Link
            href={resolveNavHref("#top")}
            className="flex min-w-0 items-center justify-center rounded-lg py-1 md:justify-start"
            aria-label="Aveariah Homestay Home"
          >
            <Image
              src="/images/aveairah-logo-horizontal.png"
              alt="Aveariah Homestay logo"
              width={715}
              height={205}
              priority
              className="h-11 w-auto sm:h-14"
            />
          </Link>

          <div className="h-11 w-11 md:hidden" aria-hidden="true" />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={resolveNavHref(item.href)}
                className="relative py-2 text-sm font-medium text-[#123E50] transition-colors hover:text-[#8A6A1F] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#C9A24A] after:transition-all hover:after:w-full"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <a
              href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
              aria-label={`Call Aveariah Homestay at ${config.business.primaryPhone}`}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#153C50]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#153C50] transition-colors hover:border-[#C9A24A] hover:bg-[#EFE9DA]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#8A6A1F]" aria-hidden="true" />
              <span className="lg:hidden">Call Now</span>
              <span className="hidden lg:inline">{config.business.primaryPhone}</span>
            </a>

            <button
              type="button"
              onClick={onBookStay}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#153C50] px-5 py-2.5 text-sm font-semibold tracking-wide text-white shadow-sm transition-all hover:bg-[#123E50] active:scale-[0.98]"
            >
              <span>Book Your Stay</span>
            </button>
          </div>
        </div>
      </header>

      {/* Native Swipeable Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        className="Drawer"
        aria-label="Mobile navigation menu"
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <nav
            ref={sheetRef}
            className="Drawer-sheet"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between border-b border-[#153C50]/10 px-5 py-4">
              <Image
                src="/images/aveairah-logo.png"
                alt="Aveariah Homestay"
                width={1024}
                height={682}
                className="h-14 w-auto"
              />
              <button
                type="button"
                onClick={closeDrawer}
                autoFocus
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[#153C50]/15 bg-white text-[#153C50] transition-colors hover:bg-[#EFE9DA]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-1 px-4 py-5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={resolveNavHref(item.href)}
                  onClick={closeDrawer}
                  className="flex min-h-12 items-center justify-between rounded-xl px-3.5 text-base font-medium text-[#123E50] transition-colors hover:bg-[#EFE9DA]"
                >
                  <span>{item.label}</span>
                  <span className="text-[#8A6A1F]" aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}

              <div className="mt-5 space-y-3 border-t border-[#153C50]/10 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onBookStay();
                  }}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#153C50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#123E50]"
                >
                  Book Your Stay
                </button>

                <a
                  href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#153C50]/20 bg-white px-5 py-3 text-sm font-semibold text-[#153C50] transition-colors hover:bg-[#EFE9DA]"
                >
                  <Phone className="h-4 w-4 text-[#8A6A1F]" aria-hidden="true" />
                  <span>Call Now ({config.business.primaryPhone})</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#2F5D46]/30 bg-[#EAF1EC] px-5 py-3 text-sm font-semibold text-[#2F5D46] transition-colors hover:bg-[#dce9df]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="border-t border-[#153C50]/10 bg-[#EFE9DA]/60 px-5 py-4 text-xs text-[#123E50]/80">
              <p className="font-semibold text-[#153C50]">
                {config.business.displayName}
              </p>
              <p className="mt-0.5">{config.business.locationLabel}</p>
              <a
                href={`tel:${config.business.primaryPhone.replace(/\s+/g, "")}`}
                className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-[#153C50] underline decoration-[#C9A24A] underline-offset-4"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {config.business.primaryPhone}
              </a>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
