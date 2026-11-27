import type { LucideIcon } from "lucide-react";
import { H2, Text } from "@/components/atoms/Typography";

export interface AmenityItem {
  icon: LucideIcon;
  title: string;
}

export interface AmenitiesShowcaseProps {
  title: string;
  description: string;
  amenities: AmenityItem[];
}

/**
 * Clean "Wellness, Above All" copy + 10-item amenity list.
 */
export function AmenitiesShowcase({
  title,
  description,
  amenities,
}: AmenitiesShowcaseProps) {
  return (
    <div className="space-y-5">
      <H2 className="font-display text-2xl font-bold text-[#1a1a1a] sm:text-3xl">
        {title}
      </H2>
      <Text className="text-[15px] leading-relaxed text-[#5d5d5d]">
        {description}
      </Text>

      <ul className="grid grid-cols-1 gap-x-6 gap-y-3 pt-1 sm:grid-cols-2">
        {amenities.map((amenity) => {
          const IconComponent = amenity.icon;
          return (
            <li key={amenity.title} className="flex items-start gap-2.5">
              <IconComponent
                className="mt-0.5 h-4 w-4 shrink-0 text-[#37465a]"
                aria-hidden="true"
              />
              <Text className="text-sm leading-snug text-[#212121]">
                {amenity.title}
              </Text>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
