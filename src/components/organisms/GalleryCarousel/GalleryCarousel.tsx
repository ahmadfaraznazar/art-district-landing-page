"use client";

import { useState } from "react";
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
 * Clean 6-slide residence image carousel with prev/next arrows and 6 dots.
 */
export function GalleryCarousel({ slides }: GalleryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const current = slides[activeIndex] ?? slides[0]!;
  const prev = () =>
    setActiveIndex((idx) => (idx === 0 ? slides.length - 1 : idx - 1));
  const next = () =>
    setActiveIndex((idx) => (idx === slides.length - 1 ? 0 : idx + 1));

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg bg-surface-100">
        <div className="relative aspect-[16/10] w-full">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div className="absolute inset-y-0 left-3 flex items-center">
          <IconButton
            icon={<ChevronLeft className="h-5 w-5" />}
            title="Previous image"
            aria-label="Previous image"
            onClick={prev}
            className="h-9 w-9 rounded-full border-0 bg-black/50 text-white hover:bg-black/75"
          />
        </div>

        <div className="absolute inset-y-0 right-3 flex items-center">
          <IconButton
            icon={<ChevronRight className="h-5 w-5" />}
            title="Next image"
            aria-label="Next image"
            onClick={next}
            className="h-9 w-9 rounded-full border-0 bg-black/50 text-white hover:bg-black/75"
          />
        </div>
      </div>

      <div
        className="mt-3.5 flex items-center justify-center gap-2"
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
              "h-2.5 w-2.5 rounded-full transition-colors",
              index === activeIndex
                ? "bg-[#212121]"
                : "bg-[#d4d4d4] hover:bg-[#9a9a9a]",
            )}
          />
        ))}
      </div>
    </div>
  );
}
