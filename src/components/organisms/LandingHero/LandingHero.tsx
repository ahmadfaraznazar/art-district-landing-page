"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { H1, Text, Caption } from "@/components/atoms/Typography";
import { Badge } from "@/components/atoms/Badge";

export interface LandingHeroProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  backgroundImage: string;
  brandLogoSrc?: string;
  brandLogoAlt?: string;
  developerLogoSrc?: string;
  developerLogoAlt?: string;
  highlights?: string[];
  formSlot: ReactNode;
}

/**
 * Full-bleed architectural hero with developer branding, headline, and lead form slot.
 */
export function LandingHero({
  title,
  subtitle,
  eyebrow,
  backgroundImage,
  brandLogoSrc,
  brandLogoAlt = "Sonate Residences",
  developerLogoSrc,
  developerLogoAlt = "Condor Developers",
  highlights = [],
  formSlot,
}: LandingHeroProps) {
  return (
    <section
      id="register"
      className="relative min-h-[680px] w-full overflow-hidden bg-[#161616] text-white"
    >
      <Image
        src={backgroundImage}
        alt={title}
        fill
        priority
        className="object-cover object-center opacity-55"
        sizes="100vw"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/55"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-24">
        {/* Top brand bar */}
        <header className="flex items-center justify-between gap-4 border-b border-white/15 pb-5">
          <div className="flex items-center gap-4">
            {brandLogoSrc && (
              <Image
                src={brandLogoSrc}
                alt={brandLogoAlt}
                width={150}
                height={44}
                className="h-9 w-auto object-contain sm:h-11"
                priority
              />
            )}
          </div>
          {developerLogoSrc && (
            <Image
              src={developerLogoSrc}
              alt={developerLogoAlt}
              width={130}
              height={40}
              className="h-8 w-auto object-contain sm:h-10"
              priority
            />
          )}
        </header>

        {/* Hero grid */}
        <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-7">
            {eyebrow && (
              <Badge
                variant="gold"
                className="border-white/30 bg-white/10 px-3.5 py-1 text-xs uppercase tracking-[0.2em] text-gold-light backdrop-blur-xs"
              >
                {eyebrow}
              </Badge>
            )}

            <H1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {title}
            </H1>

            <Text
              className="max-w-xl text-base font-light uppercase tracking-[0.22em] text-white/90 sm:text-xl"
            >
              {subtitle}
            </Text>

            {highlights.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {highlights.map((item) => (
                  <Caption
                    key={item}
                    className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-xs"
                  >
                    {item}
                  </Caption>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">{formSlot}</div>
        </div>
      </div>
    </section>
  );
}
