import Image from "next/image";

export interface LandingFooterProps {
  partnerLogoSrc?: string;
  partnerLogoAlt?: string;
}

/**
 * Thin #382e2e footer bar preserving the target page silhouette with a
 * subtle return-to-registration anchor.
 */
export function LandingFooter({
  partnerLogoSrc = "/images/sonate/pf-logo.svg",
  partnerLogoAlt = "Property Finder",
}: LandingFooterProps) {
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
        <a
          href="#register"
          className="text-xs font-medium text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline"
        >
          Register Interest ↑
        </a>
      </div>
    </footer>
  );
}
