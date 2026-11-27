import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Text } from "@/components/atoms/Typography";
import { FeatureTile } from "@/components/molecules/FeatureTile";
import { SectionHeading } from "@/components/molecules/SectionHeading";

export interface OverviewStat {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
}

export interface ProjectOverviewProps {
  eyebrow?: string;
  title: string;
  description: string;
  stats: OverviewStat[];
  primaryImage: { src: string; alt: string };
  secondaryImage: { src: string; alt: string };
}

/**
 * Architectural overview, 5 key project metrics, and dual imagery showcase.
 */
export function ProjectOverview({
  eyebrow,
  title,
  description,
  stats,
  primaryImage,
  secondaryImage,
}: ProjectOverviewProps) {
  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat) => (
            <FeatureTile
              key={stat.title}
              icon={stat.icon}
              title={stat.title}
              subtitle={stat.subtitle}
              variant="stat"
            />
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-surface-100 md:col-span-7">
            <Image
              src={primaryImage.src}
              alt={primaryImage.alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 58vw"
            />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-surface-100 md:col-span-5 md:aspect-auto">
            <Image
              src={secondaryImage.src}
              alt={secondaryImage.alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 42vw"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5">
              <Text className="font-medium text-white">
                Basement • Ground Floor • 5 Podiums • 31 Floors • Roof
              </Text>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
