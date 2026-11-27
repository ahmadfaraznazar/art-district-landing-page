import Image from "next/image";
import { MapPin } from "lucide-react";
import { Text, Caption } from "@/components/atoms/Typography";
import { Badge } from "@/components/atoms/Badge";
import { SectionHeading } from "@/components/molecules/SectionHeading";

export interface ConnectivityHighlight {
  label: string;
  detail: string;
}

export interface LocationConnectivityProps {
  eyebrow?: string;
  title: string;
  description: string;
  mapImageSrc: string;
  mapImageAlt?: string;
  highlights?: ConnectivityHighlight[];
}

/**
 * JVT location overview paired with connectivity highlights and masterplan map.
 */
export function LocationConnectivity({
  eyebrow,
  title,
  description,
  mapImageSrc,
  mapImageAlt = "Sonate Residences JVT Location Map",
  highlights = [],
}: LocationConnectivityProps) {
  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="space-y-6 lg:col-span-5">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            align="left"
          />

          {highlights.length > 0 && (
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-50 p-3.5"
                >
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep"
                    aria-hidden="true"
                  />
                  <div>
                    <Text className="font-semibold text-ink">
                      {item.label}
                    </Text>
                    <Caption className="block text-slate">{item.detail}</Caption>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Badge variant="slate" className="border-line bg-surface-50 text-ink">
            District 3, Jumeirah Village Triangle (JVT), Dubai
          </Badge>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-line bg-surface-100 shadow-sm">
            <Image
              src={mapImageSrc}
              alt={mapImageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
