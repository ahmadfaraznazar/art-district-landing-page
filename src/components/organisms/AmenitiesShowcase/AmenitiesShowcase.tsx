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
 * Clean "Wellness, Above All" copy + 10-item amenity list with crisp stroke icons.
 */
export function AmenitiesShowcase({
  title,
  description,
  amenities,
}: AmenitiesShowcaseProps) {
  return (
    <div className="space-y-4">
      <H2 className="font-display text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-3xl">
        {title}
      </H2>
      <Text className="max-w-[60ch] text-[15px] leading-relaxed text-[#5d5d5d]">
        {description}
      </Text>

      <ul className="grid grid-cols-1 gap-x-6 gap-y-3.5 pt-2 sm:grid-cols-2">
        {amenities.map((amenity) => {
          const IconComponent = amenity.icon;
          return (
            <li key={amenity.title} className="flex items-start gap-2.5">
              <IconComponent
                className="mt-0.5 h-4 w-4 shrink-0 text-[#37465a]"
                strokeWidth={1.75}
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
