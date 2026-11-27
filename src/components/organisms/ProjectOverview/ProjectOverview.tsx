import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Text } from "@/components/atoms/Typography";

export interface OverviewStat {
  icon: LucideIcon;
  title: string;
}

export interface ProjectOverviewProps {
  description: string;
  stats: OverviewStat[];
  image: { src: string; alt: string };
}

/**
 * Clean white overview section with balanced 65ch measure and 5 key facts.
 */
export function ProjectOverview({
  description,
  stats,
  image,
}: ProjectOverviewProps) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        <div className="lg:col-span-5">
          <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface-100">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.015]"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <Text className="max-w-[65ch] text-base leading-relaxed text-[#3c3c3c]">
            {description}
          </Text>

          <ul className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            {stats.map((stat) => {
              const IconComponent = stat.icon;
              return (
                <li key={stat.title} className="flex items-center gap-3">
                  <IconComponent
                    className="h-5 w-5 shrink-0 text-[#37465a]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <Text className="text-sm font-medium text-[#212121]">
                    {stat.title}
                  </Text>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
