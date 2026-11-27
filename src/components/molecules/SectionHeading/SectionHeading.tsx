import { cn } from "@/lib/utils";
import { H2, Text, Caption } from "@/components/atoms/Typography";

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Consistent section header with optional eyebrow, title, and supporting copy.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "space-y-3",
        isCenter ? "mx-auto max-w-3xl text-center" : "max-w-2xl text-left",
        className,
      )}
    >
      {eyebrow && (
        <Caption
          className={cn(
            "inline-block font-semibold uppercase tracking-[0.2em]",
            isDark ? "text-gold-light" : "text-gold-deep",
          )}
        >
          {eyebrow}
        </Caption>
      )}
      <H2
        className={cn(
          "font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight",
          isDark ? "text-white" : "text-ink",
        )}
      >
        {title}
      </H2>
      {description && (
        <Text
          className={cn(
            "text-base leading-relaxed",
            isDark ? "text-surface-300" : "text-slate",
          )}
        >
          {description}
        </Text>
      )}
    </div>
  );
}
