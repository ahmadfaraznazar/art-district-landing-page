"use client";

import Image from "next/image";
import { ArrowUp } from "lucide-react";

export interface LandingFooterProps {
  partnerLogoSrc?: string;
  partnerLogoAlt?: string;
}

/**
 * Thin #382e2e footer bar with smooth scroll-to-register microinteraction
 * that focuses the lead form's Name field on arrival.
 */
export function LandingFooter({
  partnerLogoSrc = "/images/arts-district/wordmark-light.webp",
  partnerLogoAlt = "The Arts District by Binghatti",
}: LandingFooterProps) {
  const handleScrollToRegister = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const registerEl = document.getElementById("register");
    if (registerEl) {
      registerEl.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }

    const focusDelay = prefersReduced ? 0 : 450;
    window.setTimeout(() => {
      const nameInput = document.getElementById("lead-name");
      nameInput?.focus({ preventScroll: true });
    }, focusDelay);
  };

  return (
    <footer className="flex h-11 w-full items-center justify-between bg-[#382e2e] px-4 sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        {partnerLogoSrc ? (
          <Image
            src={partnerLogoSrc}
            alt={partnerLogoAlt}
            width={110}
            height={20}
            className="h-4 w-auto object-contain"
          />
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleScrollToRegister}
          className="group inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-white/85 transition-colors duration-150 hover:text-white active:scale-[0.97]"
        >
          <span>Register Interest</span>
          <ArrowUp
            className="h-3.5 w-3.5 transition-transform duration-150 ease-[var(--ease-out)] group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </footer>
  );
}
