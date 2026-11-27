"use client";

import {
  MapPin,
  Building2,
  Banknote,
  Maximize2,
  TrendingUp,
  Waves,
  Sparkles,
  Dumbbell,
  UtensilsCrossed,
  Laptop,
  Baby,
  Trophy,
  Film,
  Trees,
  Sun,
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
        contractNumber: "O-132082",
        campaignSource: "O-132082_Condor_Sonate_Residences",
        campaignMedium: "Web_EN_ROS_Native_LeadGen",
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
        title: "Sonate Residences",
        subtitle: "A PROMISE OF A LIFE ELEVATED",
        valueLine: "Studios & 1–3 BR Apartments in JVT, Dubai • Starting from 800,000 AED",
        backgroundImage: "/images/sonate/hero-bg.jpg",
        brandLogoSrc: "/images/sonate/sonate-logo.png",
        brandLogoAlt: "Sonate Residences",
        developerLogoSrc: "/images/sonate/condor-logo.png",
        developerLogoAlt: "Condor Developers",
      }}
      leadForm={{
        title: "Register Your Interest",
        subtitle: "Get floor plans, payment plans & exclusive launch availability.",
        submitLabel: "Register Now",
        thankYouTitle: "Thank You!",
        thankYouMessage: "Your submission has been received.",
        onSubmit: handleLeadSubmit,
      }}
      overview={{
        description:
          "One-of-a-kind development by Condor Developers in Jumeirah Village Triangle, Dubai which invites you to embrace a lifestyle in which every detail is a celebration of well-being. Here, luxury meets serenity, and your home becomes a sanctuary of mindfulness, balance, and belonging. It features a Basement, Ground Floor, 5 Podiums, 31 Floors, and a Roof.",
        stats: [
          { icon: MapPin, title: "Jumeirah Village Triangle, Dubai" },
          { icon: Building2, title: "Studios & 1–3 BR Apartments" },
          { icon: Banknote, title: "From 800,000 AED" },
          { icon: Maximize2, title: "435 - 2,307 sq ft" },
          { icon: TrendingUp, title: "Lucrative ROI" },
        ],
        image: {
          src: "/images/sonate/overview-1.jpg",
          alt: "Sonate Residences architectural exterior",
        },
      }}
      amenities={{
        title: "Wellness, Above All",
        description:
          "Sonate Residences reshapes the urban living experience with an unparalleled dedication. Masterfully curated for your utmost satisfaction. At JVT Sonate Residences, your home is a canvas for a life lived in balance.",
        amenities: [
          { icon: Waves, title: "Infinity pool, sun loungers & open cabanas" },
          { icon: Sparkles, title: "Wellness sanctuary, steam & sauna" },
          { icon: Dumbbell, title: "Fitness studio & jogging tracks" },
          { icon: UtensilsCrossed, title: "Fully-equipped kitchen Fragrance garden" },
          { icon: Laptop, title: "Co-working space" },
          { icon: Baby, title: "Kid’s play area & kids pool" },
          { icon: Trophy, title: "Padel court" },
          { icon: Film, title: "Outdoor cinema" },
          { icon: Trees, title: "Landscaped rooftop forest garden" },
          { icon: Sun, title: "Spacious and well lit apartments" },
        ],
      }}
      gallery={{
        slides: [
          { src: "/images/sonate/gallery-1.jpg", alt: "Sonate Residences lifestyle view" },
          { src: "/images/sonate/gallery-2.jpg", alt: "Living room wide view" },
          { src: "/images/sonate/gallery-3.jpg", alt: "Dining area interior" },
          { src: "/images/sonate/gallery-4.jpg", alt: "Living area lounge view" },
          { src: "/images/sonate/gallery-5.jpg", alt: "2 bedroom master suite" },
          { src: "/images/sonate/gallery-6.jpg", alt: "Wellness sanctuary and lounge" },
        ],
      }}
      bannerImage={{
        src: "/images/sonate/banner-break.png",
        alt: "Sonate Residences architectural showcase",
      }}
      location={{
        title: "Serenity Seamlessly Intertwined with Connectivity",
        description:
          "Jumeirah Village Triangle (JVT), a haven for growing families and young couples seeking an inclusive lifestyle. This tranquil haven boasts superb schools, making it an ideal location for families with children. The community is designed to cater to every resident, including our furry friends, with nearby pet stores and top-notch veterinary clinics. With seamless access to highways like Sheikh Mohammed Bin Zayed and Al Khail, JVT ensures connectivity for travel needs. Welcome to a life where nature meets everyday living in Dubai’s immersive landscape.",
        mapImageSrc: "/images/sonate/location-map.webp",
        mapImageAlt: "Sonate Residences JVT Location Map",
      }}
      footer={{
        partnerLogoSrc: "/images/sonate/pf-logo.svg",
        partnerLogoAlt: "Property Finder",
      }}
    />
  );
}
