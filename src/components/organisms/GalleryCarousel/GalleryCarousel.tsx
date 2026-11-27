"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/atoms/IconButton";
import { Caption } from "@/components/atoms/Typography";
import { SectionHeading } from "@/components/molecules/SectionHeading";

export interface GallerySlide {
  src: string;
  alt: string;
  caption?: string;
}

export interface GalleryCarouselProps {
  eyebrow?: string;
  title: string;
  description?: string;
  slides: GallerySlide[];
}

/**
 * Interactive 6-slide residence gallery with prev/next controls and dot indicators.
 */
export function GalleryCarousel({
  eyebrow,
  title,
  description,
  slides,
}: GalleryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const current = slides[activeIndex] ?? slides[0]!;
  const prev = () =>
    setActiveIndex((idx) => (idx === 0 ? slides.length - 1 : idx - 1));
  const next = () =>
    setActiveIndex((idx) => (idx === slides.length - 1 ? 0 : idx + 1));

  return (
    <section className="bg-[#161616] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
          tone="dark"
        />

        <div className="relative mt-10 overflow-hidden rounded-2xl border border-white/10 bg-black">
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={current.src}
              alt={current.alt}
              fill
              className="object-cover transition-opacity duration-300"
              sizes="(max-width: 1280px) 100vw, 1200px"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent"
              aria-hidden="true"
            />
          </div>

          <div className="absolute inset-y-0 left-3 flex items-center sm:left-5">
            <IconButton
              icon={<ChevronLeft className="h-5 w-5" />}
              title="Previous image"
              aria-label="Previous image"
              onClick={prev}
              className="h-10 w-10 rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/85"
            />
          </div>

          <div className="absolute inset-y-0 right-3 flex items-center sm:right-5">
            <IconButton
              icon={<ChevronRight className="h-5 w-5" />}
              title="Next image"
              aria-label="Next image"
              onClick={next}
              className="h-10 w-10 rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/85"
            />
          </div>

          {current.caption && (
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
              <Caption className="text-sm font-medium text-white/95">
                {current.caption}
              </Caption>
              <Caption className="text-xs text-white/75 tabular-nums">
                {activeIndex + 1} / {slides.length}
              </Caption>
            </div>
          )}
        </div>

        {/* Dot indicators */}
        <div
          className="mt-5 flex items-center justify-center gap-2.5"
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
                "h-2.5 rounded-full transition-all",
                index === activeIndex
                  ? "w-7 bg-gold-light"
                  : "w-2.5 bg-white/30 hover:bg-white/55",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
