import Image from "next/image";
import { H2, Text } from "@/components/atoms/Typography";

export interface LocationConnectivityProps {
  title: string;
  description: string;
  mapImageSrc: string;
  mapImageAlt?: string;
}

/**
 * Clean white location section with connectivity copy and map/location visual.
 */
export function LocationConnectivity({
  title,
  description,
  mapImageSrc,
  mapImageAlt = "The Arts District Location Map",
}: LocationConnectivityProps) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[65ch] space-y-3 text-center">
          <H2 className="font-display text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-3xl">
            {title}
          </H2>
          <Text className="text-[15px] leading-relaxed text-[#5d5d5d]">
            {description}
          </Text>
        </div>

        <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-line bg-surface-100">
          <Image
            src={mapImageSrc}
            alt={mapImageAlt}
            fill
            className="object-cover"
            sizes="(max-width: 1280px) 100vw, 1152px"
          />
        </div>
      </div>
    </section>
  );
}
