"use client";

import { useEffect, useRef, useState } from "react";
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

const HERO_SLIDES = [
  {
    id: "porch",
    src: "/images/hero-porch.png",
    alt: "Warm evening view of Aveariah Homestay veranda, courtyard lights, and garden blooms in Kerala",
    objectClass: "object-[70%_30%] sm:object-center",
    isLcp: true,
  },
  {
    id: "exterior",
    src: "/images/homestay-exterior.jpg",
    alt: "Full exterior view of Aveariah Homestay surrounded by palm trees and garden greenery in Kerala",
    objectClass: "object-center",
    isLcp: false,
  },
  {
    id: "room-wood-ceiling",
    src: "/images/room-wood-ceiling.jpg",
    alt: "Wooden ceiling AC bedroom at Aveariah Homestay with warm lighting and crisp white bedding",
    objectClass: "object-[center_62%] sm:object-[center_65%]",
    isLcp: false,
  },
] as const;

// Append clone of slide 0 at the end so forward scrolling loops seamlessly (1 -> 2 -> 3 -> 1)
const RENDER_SLIDES = [
  ...HERO_SLIDES,
  {
    ...HERO_SLIDES[0],
    id: "porch-loop-clone",
    alt: "",
    isLcp: false,
    isClone: true,
  },
];

export function HeroSection({ config, onBookStay }: HeroSectionProps) {
  const lowestPrice = getLowestActiveStartingPrice(config);
  const { totalRooms, outhouses } = config.propertyInventory;
  const telHref = `tel:${config.business.primaryPhone.replace(/\s+/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [instantJump, setInstantJump] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [userHovering, setUserHovering] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const dragOffsetRef = useRef(0);
  const touchRef = useRef<{
    startX: number;
    startY: number;
    lockedAxis: "x" | "y" | null;
  } | null>(null);
  const mouseDragRef = useRef<{ startX: number } | null>(null);
  const wheelCooldownRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const goToSlide = (targetIndex: number) => {
    setInstantJump(false);
    setActiveIndex(targetIndex);
  };

  useEffect(() => {
    if (userHovering || isDragging || reduceMotion) return;

    const timer = window.setInterval(() => {
      setInstantJump(false);
      setActiveIndex((prev) => (prev >= HERO_SLIDES.length ? 1 : prev + 1));
    }, 4200);

    return () => window.clearInterval(timer);
  }, [userHovering, isDragging, reduceMotion]);

  const handleTrackTransitionEnd = (
    e: React.TransitionEvent<HTMLDivElement>
  ) => {
    if (e.propertyName !== "transform") return;
    if (activeIndex === HERO_SLIDES.length) {
      setInstantJump(true);
      setActiveIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setInstantJump(false));
      });
    }
  };

  const finishSwipe = (deltaX: number) => {
    const width = containerRef.current?.clientWidth || 360;
    const threshold = Math.min(64, width * 0.14);
    dragOffsetRef.current = 0;
    setIsDragging(false);
    setDragOffsetPx(0);

    if (deltaX < -threshold) {
      goToSlide(activeIndex >= HERO_SLIDES.length ? 1 : activeIndex + 1);
    } else if (deltaX > threshold) {
      goToSlide(activeIndex <= 0 ? HERO_SLIDES.length - 1 : activeIndex - 1);
    }
  };

  const displayDotIndex = activeIndex % HERO_SLIDES.length;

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
      aria-label="Aveariah Homestay introduction"
      className="relative overflow-hidden bg-[#0E2730]"
    >
      <div
        ref={containerRef}
        style={{ touchAction: "pan-y" }}
        className="relative flex h-[510px] items-end pb-9 pt-24 select-none sm:h-[clamp(540px,68svh,640px)] sm:items-center sm:py-20"
        onMouseEnter={() => setUserHovering(true)}
        onMouseLeave={() => {
          setUserHovering(false);
          if (mouseDragRef.current) {
            mouseDragRef.current = null;
            finishSwipe(dragOffsetRef.current);
          }
        }}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (!touch) return;
          if (activeIndex === HERO_SLIDES.length) {
            setInstantJump(true);
            setActiveIndex(0);
          }
          touchRef.current = {
            startX: touch.clientX,
            startY: touch.clientY,
            lockedAxis: null,
          };
          setUserHovering(true);
        }}
        onTouchMove={(e) => {
          const state = touchRef.current;
          const touch = e.touches[0];
          if (!state || !touch) return;
          const dx = touch.clientX - state.startX;
          const dy = touch.clientY - state.startY;
          if (!state.lockedAxis) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            state.lockedAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
          }
          if (state.lockedAxis === "x") {
            dragOffsetRef.current = dx;
            setInstantJump(false);
            setIsDragging(true);
            setDragOffsetPx(dx);
          }
        }}
        onTouchEnd={() => {
          const state = touchRef.current;
          touchRef.current = null;
          setUserHovering(false);
          if (state?.lockedAxis === "x") {
            finishSwipe(dragOffsetRef.current);
          } else {
            dragOffsetRef.current = 0;
            setIsDragging(false);
            setDragOffsetPx(0);
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          const target = e.target as HTMLElement;
          if (target.closest("a, button")) return;
          if (activeIndex === HERO_SLIDES.length) {
            setInstantJump(true);
            setActiveIndex(0);
          }
          mouseDragRef.current = { startX: e.clientX };
          setIsDragging(true);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !mouseDragRef.current) return;
          const dx = e.clientX - mouseDragRef.current.startX;
          dragOffsetRef.current = dx;
          setDragOffsetPx(dx);
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse" || !mouseDragRef.current) return;
          const dx = e.clientX - mouseDragRef.current.startX;
          mouseDragRef.current = null;
          finishSwipe(dx);
        }}
        onWheel={(e) => {
          if (
            Math.abs(e.deltaX) <= Math.abs(e.deltaY) ||
            Math.abs(e.deltaX) < 20
          ) {
            return;
          }
          const now = Date.now();
          if (now - wheelCooldownRef.current < 750) return;
          wheelCooldownRef.current = now;
          if (e.deltaX > 0) {
            goToSlide(activeIndex >= HERO_SLIDES.length ? 1 : activeIndex + 1);
          } else {
            goToSlide(activeIndex <= 0 ? HERO_SLIDES.length - 1 : activeIndex - 1);
          }
        }}
      >
        {/* Compositor-accelerated smooth horizontal track */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            style={{
              transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
              transition:
                isDragging || instantJump || reduceMotion
                  ? "none"
                  : "transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="flex h-full w-full"
          >
            {RENDER_SLIDES.map((slide) => {
              const isClone = "isClone" in slide && slide.isClone;
              return (
                <div
                  key={slide.id}
                  aria-hidden={isClone || undefined}
                  className="relative h-full w-full shrink-0"
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    priority={slide.isLcp}
                    fetchPriority={slide.isLcp ? "high" : "low"}
                    sizes="100vw"
                    className={`object-cover ${slide.objectClass}`}
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile bottom-up scrim: keeps upper porch & room ceiling bright */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 sm:hidden"
          style={{
            background:
              "linear-gradient(0deg, rgba(14, 39, 48, 0.94) 0%, rgba(14, 39, 48, 0.72) 38%, rgba(14, 39, 48, 0.12) 60%, rgba(14, 39, 48, 0) 78%)",
          }}
        />

        {/* Desktop left-to-right scrim: keeps right side bright */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 hidden sm:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(14, 39, 48, 0.95) 0%, rgba(14, 39, 48, 0.86) 34%, rgba(14, 39, 48, 0.35) 54%, rgba(14, 39, 48, 0) 70%)",
          }}
        />

        <div className="pointer-events-none relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl text-white"
          >
            <h1 className="font-serif text-[2rem] font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Peaceful Rooms in Varkala, Kerala
            </h1>

            <p className="prose-pretty mt-2.5 max-w-sm text-sm leading-relaxed text-[#F7F4EC]/90 sm:mt-4 sm:max-w-md sm:text-lg">
              Experience comfort, peaceful garden surroundings, and warm
              hospitality at Aveariah Homestay in Varkala.
            </p>

            <div className="pointer-events-auto mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <a
                href="#rooms"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#C9A24A] px-4 py-2.5 text-xs font-semibold text-[#123E50] shadow-md transition-all hover:bg-[#d6b15c] active:scale-[0.98] sm:min-h-12 sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <span>Explore Our Rooms</span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={onBookStay}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/45 bg-white/12 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 active:scale-[0.98] sm:min-h-12 sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <span>Book Your Stay</span>
              </button>

              <a
                href={telHref}
                className="hidden min-h-12 items-center justify-center gap-2 rounded-full border border-[#C9A24A]/65 bg-[#0D2936]/75 px-5 py-3.5 text-sm font-semibold text-[#F7F4EC] backdrop-blur-sm transition-all hover:bg-[#153C50] active:scale-[0.98] sm:inline-flex"
              >
                <Phone className="h-4 w-4 text-[#C9A24A]" aria-hidden="true" />
                <span>Call Now</span>
              </a>
            </div>

            <p className="mt-3 text-[11px] font-medium text-[#F7F4EC]/85 sm:mt-4 sm:text-xs">
              Rooms from{" "}
              <strong className="font-semibold text-[#C9A24A]">
                {formatINR(lowestPrice, config.business.currencySymbol)} / night
              </strong>{" "}
              · {totalRooms} rooms &amp; {outhouses} outhouse
            </p>
          </motion.div>
        </div>

        {/* Manual slide indicator dots */}
        <div className="pointer-events-auto absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-full bg-[#0D2936]/60 px-2 py-1 backdrop-blur-sm sm:bottom-5 sm:right-6">
          {HERO_SLIDES.map((slide, idx) => {
            const active = displayDotIndex === idx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`View photo ${idx + 1} of ${HERO_SLIDES.length}`}
                aria-current={active ? "true" : undefined}
                className="inline-flex h-6 w-6 items-center justify-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    active ? "w-5 bg-[#C9A24A]" : "w-2 bg-white/55 hover:bg-white"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Property highlights ribbon */}
      <div className="relative z-20 border-t border-white/10 bg-[#F7F4EC]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-[#C9A24A]/25 px-1 sm:grid-cols-4 sm:divide-y-0 sm:px-6">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-1.5 px-2.5 py-3 text-center sm:gap-2 sm:px-3 sm:py-5"
              >
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-[#8A6A1F] sm:h-4 sm:w-4"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-semibold tracking-wide text-[#153C50] sm:text-sm">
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
