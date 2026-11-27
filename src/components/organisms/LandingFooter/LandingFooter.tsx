"use client";

import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Divider } from "@/components/atoms/Divider";
import { Text, Caption } from "@/components/atoms/Typography";

export interface LandingFooterProps {
  brandLogoSrc?: string;
  developerLogoSrc?: string;
  ctaLabel?: string;
  copyrightText?: string;
}

/**
 * Minimal architectural footer with scroll-to-registration CTA.
 */
export function LandingFooter({
  brandLogoSrc,
  developerLogoSrc,
  ctaLabel = "Register Interest",
  copyrightText = "© 2026 Sonate Residences by Condor Developers. All rights reserved.",
}: LandingFooterProps) {
  const scrollToTop = () => {
    const el = document.getElementById("register");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-[#161616] py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-6">
            {brandLogoSrc && (
              <Image
                src={brandLogoSrc}
                alt="Sonate Residences"
                width={130}
                height={36}
                className="h-8 w-auto object-contain"
              />
            )}
            {developerLogoSrc && (
              <Image
                src={developerLogoSrc}
                alt="Condor Developers"
                width={110}
                height={32}
                className="h-7 w-auto object-contain opacity-85"
              />
            )}
          </div>

          <Button
            type="button"
            variant="gold"
            size="md"
            rightIcon={<ArrowUp className="h-4 w-4" />}
            onClick={scrollToTop}
          >
            {ctaLabel}
          </Button>
        </div>

        <Divider className="my-8 border-white/10" />

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <Text className="text-xs text-white/70">
            Jumeirah Village Triangle (JVT), Dubai, United Arab Emirates
          </Text>
          <Caption className="text-white/60">{copyrightText}</Caption>
        </div>
      </div>
    </footer>
  );
}
