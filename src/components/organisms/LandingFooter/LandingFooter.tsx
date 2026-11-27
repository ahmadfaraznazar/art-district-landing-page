import Image from "next/image";

export interface LandingFooterProps {
  partnerLogoSrc?: string;
  partnerLogoAlt?: string;
}

/**
 * Thin #382e2e footer bar matching the target page.
 */
export function LandingFooter({
  partnerLogoSrc = "/images/sonate/pf-logo.svg",
  partnerLogoAlt = "Property Finder",
}: LandingFooterProps) {
  return (
    <footer className="flex h-10 w-full items-center justify-center bg-[#382e2e] px-4">
      {partnerLogoSrc && (
        <Image
          src={partnerLogoSrc}
          alt={partnerLogoAlt}
          width={110}
          height={20}
          className="h-4 w-auto object-contain"
        />
      )}
    </footer>
  );
}
