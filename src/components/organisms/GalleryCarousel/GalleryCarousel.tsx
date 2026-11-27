"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/atoms/IconButton";

export interface GallerySlide {
  src: string;
  alt: string;
}

export interface GalleryCarouselProps {
  slides: GallerySlide[];
}

/**
 * Accessible 6-slide residence gallery with 44px touch targets,
 * keyboard arrow support, and tactile press feedback.
 */
export function GalleryCarousel({ slides }: GalleryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const prev = () =>
    setActiveIndex((idx) => (idx === 0 ? slides.length - 1 : idx - 1));
  const next = () =>
    setActiveIndex((idx) => (idx === slides.length - 1 ? 0 : idx + 1));

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Residence interior and lifestyle gallery"
      className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#37465a]"
    >
      <div className="relative overflow-hidden rounded-xl border border-line bg-surface-100">
        <div className="relative aspect-[16/10] w-full">
          {slides.map((slide, index) => (
            <Image
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              fill
              className={cn(
                "object-cover transition-opacity duration-300 ease-[var(--ease-out)]",
                index === activeIndex ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          ))}
        </div>

        <div className="absolute inset-y-0 left-3 flex items-center">
          <IconButton
            variant="primary"
            icon={<ChevronLeft className="h-5 w-5" />}
            title="Previous image"
            aria-label="Previous image"
            onClick={prev}
            className="h-11 w-11 cursor-pointer rounded-full border border-white/25 bg-[#161616]/80 text-white shadow-md backdrop-blur-xs transition-transform duration-150 ease-[var(--ease-out)] hover:bg-[#161616] active:scale-95"
          />
        </div>

        <div className="absolute inset-y-0 right-3 flex items-center">
          <IconButton
            variant="primary"
            icon={<ChevronRight className="h-5 w-5" />}
            title="Next image"
            aria-label="Next image"
            onClick={next}
            className="h-11 w-11 cursor-pointer rounded-full border border-white/25 bg-[#161616]/80 text-white shadow-md backdrop-blur-xs transition-transform duration-150 ease-[var(--ease-out)] hover:bg-[#161616] active:scale-95"
          />
        </div>

        <span
          aria-live="polite"
          className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white tabular-nums backdrop-blur-xs"
        >
          {activeIndex + 1} / {slides.length}
        </span>
      </div>

      <div
        className="mt-4 flex items-center justify-center gap-2.5"
        role="tablist"
        aria-label="Gallery slides"
      >
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`View slide ${index + 1}: ${slide.alt}`}
            onClick={() => setActiveIndex(index)}
            className={cn(
              "h-2.5 cursor-pointer rounded-full transition-all duration-200 ease-[var(--ease-out)]",
              index === activeIndex
                ? "w-6 bg-[#212121]"
                : "w-2.5 bg-[#d4d4d4] hover:bg-[#9a9a9a]",
            )}
          />
        ))}
      </div>
    </div>
  );
}
