"use client";

import Image from "next/image";
import {
  LandingHero,
  type LandingHeroProps,
} from "@/components/organisms/LandingHero";
import {
  LeadCaptureForm,
  type LeadCaptureFormProps,
} from "@/components/organisms/LeadCaptureForm";
import {
  ProjectOverview,
  type ProjectOverviewProps,
} from "@/components/organisms/ProjectOverview";
import {
  AmenitiesShowcase,
  type AmenitiesShowcaseProps,
} from "@/components/organisms/AmenitiesShowcase";
import {
  GalleryCarousel,
  type GalleryCarouselProps,
} from "@/components/organisms/GalleryCarousel";
import {
  LocationConnectivity,
  type LocationConnectivityProps,
} from "@/components/organisms/LocationConnectivity";
import {
  LandingFooter,
  type LandingFooterProps,
} from "@/components/organisms/LandingFooter";

export interface LandingPageTemplateProps {
  hero: Omit<LandingHeroProps, "formSlot">;
  leadForm: LeadCaptureFormProps;
  overview: ProjectOverviewProps;
  amenities: AmenitiesShowcaseProps;
  gallery: GalleryCarouselProps;
  bannerImage: { src: string; alt: string };
  location: LocationConnectivityProps;
  footer: LandingFooterProps;
}

/**
 * Exact 6-section layout matching Sonate Residences:
 * 1. Hero + Lead Form
 * 2. Overview + 5 Key Facts (white)
 * 3. Wellness Amenities + 6-Slide Gallery (white)
 * 4. Full-width architectural banner break
 * 5. Location & Connectivity Map (white)
 * 6. Thin #382e2e footer bar
 */
export function LandingPageTemplate({
  hero,
  leadForm,
  overview,
  amenities,
  gallery,
  bannerImage,
  location,
  footer,
}: LandingPageTemplateProps) {
  return (
    <main className="flex min-h-screen flex-col bg-white">
      <LandingHero {...hero} formSlot={<LeadCaptureForm {...leadForm} />} />

      <ProjectOverview {...overview} />

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <AmenitiesShowcase {...amenities} />
          </div>
          <div className="lg:col-span-6">
            <GalleryCarousel {...gallery} />
          </div>
        </div>
      </section>

      <section className="relative h-64 w-full bg-[#313131] sm:h-[420px]">
        <Image
          src={bannerImage.src}
          alt={bannerImage.alt}
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
      </section>

      <LocationConnectivity {...location} />

      <LandingFooter {...footer} />
    </main>
  );
}
