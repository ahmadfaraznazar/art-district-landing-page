"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { H1, Text } from "@/components/atoms/Typography";

export interface LandingHeroProps {
  title: string;
  subtitle: string;
  valueLine?: string;
  backgroundImage: string;
  brandLogoSrc?: string;
  brandLogoAlt?: string;
  developerLogoSrc?: string;
  developerLogoAlt?: string;
  formSlot: ReactNode;
}

/**
 * Full-bleed hero preserving the minimal 6-section layout
 * with crisp above-the-fold value clarity.
 */
export function LandingHero({
  title,
  subtitle,
  valueLine,
  backgroundImage,
  brandLogoSrc,
  brandLogoAlt = "The Arts District",
  developerLogoSrc,
  developerLogoAlt = "Binghatti Developers",
  formSlot,
}: LandingHeroProps) {
  return (
    <section
      id="register"
      className="relative z-20 flex min-h-[760px] w-full flex-col justify-between bg-[#161616] text-white"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Image
          src={backgroundImage}
          alt={title}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/45 to-black/40" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        {/* Top brand bar */}
        <header className="flex items-center justify-between gap-4">
          {brandLogoSrc ? (
            <Image
              src={brandLogoSrc}
              alt={brandLogoAlt}
              width={160}
              height={48}
              className="h-10 w-auto object-contain sm:h-12"
              priority
            />
          ) : (
            <span className="font-display text-xl font-bold">{title}</span>
          )}
          {developerLogoSrc && (
            <Image
              src={developerLogoSrc}
              alt={developerLogoAlt}
              width={130}
              height={40}
              className="h-7 w-auto object-contain brightness-0 invert sm:h-9"
              priority
            />
          )}
        </header>

        {/* Hero main content + Lead form */}
        <div className="my-auto grid items-center gap-10 py-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            <H1 className="font-display text-4xl font-light uppercase tracking-[0.14em] text-white sm:text-5xl">
              {title}
            </H1>
            <Text className="text-base font-light uppercase tracking-[0.24em] text-white/95 sm:text-lg">
              {subtitle}
            </Text>
            {valueLine && (
              <Text className="max-w-lg pt-1 text-sm font-normal tracking-wide text-white/80">
                {valueLine}
              </Text>
            )}
          </div>

          <div className="lg:col-span-5">{formSlot}</div>
        </div>

        <div className="h-2" aria-hidden="true" />
      </div>
    </section>
  );
}
