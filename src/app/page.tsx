"use client";

import {
  MapPin,
  Building2,
  Banknote,
  CalendarClock,
  Maximize2,
  Palette,
  ShoppingBag,
  GraduationCap,
  TrainFront,
  Percent,
  KeyRound,
  Sparkles,
  Trees,
  Store,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { LandingPageTemplate } from "@/components/templates/LandingPageTemplate";
import type { LeadPayload } from "@/components/organisms/LeadCaptureForm";

export default function HomePage() {
  const handleLeadSubmit = async (payload: LeadPayload) => {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        contractNumber: "ARTS-DISTRICT-BINGHATTI",
        campaignSource: "The_Arts_District_Binghatti",
        campaignMedium: "Web_EN_Native_LeadGen",
      }),
    });

    const data = (await res.json()) as { success?: boolean; message?: string };
    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to submit your inquiry.");
    }

    toast.success(data.message || "Thank you! Your submission has been received.");
  };

  return (
    <LandingPageTemplate
      hero={{
        title: "The Arts District",
        subtitle: "BY BINGHATTI • AL ROWAIYAH FIRST, DUBAI",
        valueLine:
          "Studios from AED 525K • 1BR from AED 850K • 2BR from AED 1.3M • 60/40 Plan (from AED 2,500/mo)",
        backgroundImage: "/images/arts-district/hero-bg.webp",
        brandLogoSrc: "/images/arts-district/wordmark-light.webp",
        brandLogoAlt: "The Arts District by Binghatti",
        developerLogoSrc: "/images/arts-district/binghatti-logo.svg",
        developerLogoAlt: "Binghatti Developers",
      }}
      leadForm={{
        title: "Register for EOI Day",
        subtitle: "Claim the 7% early EOI launch offer, floor plans & 60/40 payment schedule.",
        submitLabel: "Register Now",
        thankYouTitle: "Thank You!",
        thankYouMessage: "Your submission has been received.",
        onSubmit: handleLeadSubmit,
      }}
      overview={{
        description:
          "An art-led master-planned residential community by Binghatti Developers in Al Rowaiyah First, inside Tilal Binghatti. Designed with Ground + 4 Podiums + 14 residential floors, it brings together an iconic art boulevard, integrated retail, a school, and a shopping mall—with flexible 60/40 monthly payment plans starting from AED 2,500 per month.",
        stats: [
          { icon: MapPin, title: "Al Rowaiyah First, Tilal Binghatti" },
          { icon: Building2, title: "Studios, 1 & 2 BR Apartments" },
          { icon: Banknote, title: "From AED 525,000 (AED 485K Cash)" },
          { icon: CalendarClock, title: "From AED 2,500 / mo (60/40 Plan)" },
          { icon: Maximize2, title: "370 – 1,240+ sq ft" },
        ],
        image: {
          src: "/images/arts-district/overview.webp",
          alt: "The Arts District by Binghatti master community overview",
        },
      }}
      amenities={{
        title: "Tilal Binghatti, The Community",
        description:
          "A new arts district crafted for modern living and long-term value. Enjoy gallery-inspired architecture, walkable retail, and effortless monthly installments—60% during construction and 40% on completion.",
        amenities: [
          { icon: Palette, title: "The Art Boulevard & cultural promenade" },
          { icon: ShoppingBag, title: "Integrated community shopping mall" },
          { icon: GraduationCap, title: "On-site international school" },
          { icon: Percent, title: "7% early EOI launch offer" },
          { icon: KeyRound, title: "Book a studio from AED 75K (fees incl.)" },
          { icon: ShieldCheck, title: "60/40 payment plan (20% down payment)" },
          { icon: Store, title: "Curated ground & podium retail" },
          { icon: Trees, title: "Landscaped podium decks & courtyards" },
          { icon: Sparkles, title: "Contemporary Binghatti interiors" },
          { icon: TrainFront, title: "Metro Blue Line to Silicon Oasis (2029)" },
        ],
      }}
      gallery={{
        slides: [
          {
            src: "/images/arts-district/arts-district-4k.jpg",
            alt: "The Arts District by Binghatti 4K architectural view",
          },
          {
            src: "/images/arts-district/gallery-1.webp",
            alt: "The Arts District by Binghatti exterior and boulevard",
          },
          {
            src: "/images/arts-district/tilal-community.jpg",
            alt: "Tilal Binghatti master community panoramic view",
          },
          {
            src: "/images/arts-district/hero-bg.webp",
            alt: "The Arts District by Binghatti architectural facade",
          },
          {
            src: "/images/arts-district/gallery-3.webp",
            alt: "The Arts District contemporary apartment interior",
          },
          {
            src: "/images/arts-district/tilal-architecture.jpg",
            alt: "Tilal Binghatti residential architecture",
          },
          {
            src: "/images/arts-district/location-visual.webp",
            alt: "The Arts District community and masterplan view",
          },
          {
            src: "/images/arts-district/gallery-6.webp",
            alt: "The Arts District architectural evening view",
          },
        ],
      }}
      bannerImage={{
        src: "/images/arts-district/banner-break.webp",
        alt: "The Arts District by Binghatti architectural showcase",
      }}
      location={{
        title: "Connected to Everything That Matters",
        description:
          "Situated in Al Rowaiyah First inside Tilal Binghatti, near Dubai Silicon Oasis and Dubai Academic City, with direct access to E611, E311, D54, and D77. Reach Meydan in 10 minutes, Dubai International Airport (DXB) in 15 minutes, and Downtown Dubai in 17 minutes—plus future Metro Blue Line connectivity opening in 2029.",
        mapImageSrc: "/images/arts-district/location-visual.webp",
        mapImageAlt: "The Arts District by Binghatti location and connectivity",
      }}
      footer={{
        partnerLogoSrc: "/images/arts-district/wordmark-light.webp",
        partnerLogoAlt: "The Arts District by Binghatti",
      }}
    />
  );
}
