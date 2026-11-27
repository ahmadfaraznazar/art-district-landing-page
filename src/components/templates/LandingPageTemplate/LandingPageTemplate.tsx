"use client";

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
  location: LocationConnectivityProps;
  footer: LandingFooterProps;
}

/**
 * Full landing page layout template assembling hero, overview, amenities,
 * gallery, location connectivity, and footer sections.
 */
export function LandingPageTemplate({
  hero,
  leadForm,
  overview,
  amenities,
  gallery,
  location,
  footer,
}: LandingPageTemplateProps) {
  return (
    <main className="flex min-h-screen flex-col bg-paper">
      <LandingHero {...hero} formSlot={<LeadCaptureForm {...leadForm} />} />
      <ProjectOverview {...overview} />
      <AmenitiesShowcase {...amenities} />
      <GalleryCarousel {...gallery} />
      <LocationConnectivity {...location} />
      <LandingFooter {...footer} />
    </main>
  );
}
