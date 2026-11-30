"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryMediaItem } from "@/types/homestay";
import { attachClosedByFallback, closeTopLayerDialog } from "@/lib/dialog-utils";

interface LightboxModalProps {
  items: GalleryMediaItem[];
  activeId: string | null;
  onClose: () => void;
  onSelectId: (id: string) => void;
}

export function LightboxModal({
  items,
  activeId,
  onClose,
  onSelectId,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const activeIndex = activeId
    ? items.findIndex((item) => item.id === activeId)
    : -1;
  const currentItem = activeIndex >= 0 ? items[activeIndex] : null;

  const handleClose = useCallback(() => {
    void closeTopLayerDialog(dialogRef.current, () => {
      if (dialogRef.current) dialogRef.current.returnValue = "";
      onClose();
    });
  }, [onClose]);

  const showPrev = useCallback(() => {
    if (items.length <= 1 || activeIndex < 0) return;
    const prevIndex = (activeIndex - 1 + items.length) % items.length;
    onSelectId(items[prevIndex].id);
  }, [activeIndex, items, onSelectId]);

  const showNext = useCallback(() => {
    if (items.length <= 1 || activeIndex < 0) return;
    const nextIndex = (activeIndex + 1) % items.length;
    onSelectId(items[nextIndex].id);
  }, [activeIndex, items, onSelectId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeId && currentItem) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [activeId, currentItem]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const cleanupFallback = attachClosedByFallback(dialog, handleClose);

    const onCancel = (e: Event) => {
      e.preventDefault();
      handleClose();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!dialog.open) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showNext();
      }
    };

    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("keydown", onKeyDown);

    return () => {
      cleanupFallback();
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("keydown", onKeyDown);
    };
  }, [handleClose, showNext, showPrev]);

  return (
    <dialog
      ref={dialogRef}
      id="gallery-lightbox"
      aria-labelledby="lightbox-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="aveairah-lightbox text-white"
    >
      {currentItem ? (
        <div
          className="flex h-dvh w-full flex-col justify-between p-3 sm:p-6"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const delta = endX - touchStartX;
            setTouchStartX(null);
            if (Math.abs(delta) < 40) return;
            if (delta > 0) showPrev();
            else showNext();
          }}
        >
          {/* Top bar */}
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#C9A24A] uppercase">
                {currentItem.subtitle} · {activeIndex + 1} / {items.length}
              </p>
              <h1
                id="lightbox-title"
                className="truncate font-serif text-xl font-semibold text-white sm:text-2xl"
              >
                {currentItem.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleClose}
              autoFocus
              aria-label="Close photo viewer"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Center image + prev/next controls */}
          <div className="relative mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center py-3">
            {items.length > 1 ? (
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="absolute left-1 z-10 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[#0D2936]/80 text-white ring-1 ring-white/20 transition-colors hover:bg-[#153C50] sm:left-3"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            ) : null}

            <div className="relative flex h-full max-h-[68dvh] w-full items-center justify-center px-10 sm:px-16">
              <Image
                key={currentItem.id}
                src={currentItem.src}
                alt={currentItem.alt}
                width={currentItem.width}
                height={currentItem.height}
                sizes="95vw"
                className="max-h-[68dvh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            </div>

            {items.length > 1 ? (
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="absolute right-1 z-10 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[#0D2936]/80 text-white ring-1 ring-white/20 transition-colors hover:bg-[#153C50] sm:right-3"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Caption + thumbnails */}
          <div className="mx-auto w-full max-w-3xl space-y-3 text-center">
            <p className="text-xs text-white/85 sm:text-sm">
              {currentItem.caption}
            </p>

            {items.length > 1 ? (
              <div className="flex justify-center gap-2 overflow-x-auto pb-1">
                {items.map((item) => {
                  const selected = item.id === currentItem.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectId(item.id)}
                      aria-label={`View ${item.title}`}
                      aria-current={selected ? "true" : undefined}
                      className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        selected
                          ? "border-[#C9A24A] scale-105"
                          : "border-white/20 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={item.src}
                        alt=""
                        width={item.width}
                        height={item.height}
                        fetchPriority="low"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
