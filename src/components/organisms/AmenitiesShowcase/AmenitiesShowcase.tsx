import type { LucideIcon } from "lucide-react";
import { FeatureTile } from "@/components/molecules/FeatureTile";
import { SectionHeading } from "@/components/molecules/SectionHeading";

export interface AmenityItem {
  icon: LucideIcon;
  title: string;
}

export interface AmenitiesShowcaseProps {
  eyebrow?: string;
  title: string;
  description: string;
  amenities: AmenityItem[];
}

/**
 * Wellness-focused amenities grid showcasing resident facilities.
 */
export function AmenitiesShowcase({
  eyebrow,
  title,
  description,
  amenities,
}: AmenitiesShowcaseProps) {
  return (
    <section className="bg-surface-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {amenities.map((amenity) => (
            <FeatureTile
              key={amenity.title}
              icon={amenity.icon}
              title={amenity.title}
              variant="amenity"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
