import type { CSSProperties } from "react";

/**
 * Replace underscores/hyphens between words with spaces and title-case every word, e.g.
 * "full_time" → "Full Time", "female" → "Female", "visit" → "Visit",
 * "jalalpur pirwala, Lagos, Nigeria, Lagos, Nigeria" → "Jalalpur Pirwala, Lagos, Nigeria, Lagos, Nigeria".
 *
 * Strips dash placeholders ("—", "-", "--") and returns empty string.
 */
export function titleCase(value?: string | null): string {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-" || trimmed === "--" || trimmed === "null" || trimmed === "undefined") {
    return "";
  }
  return trimmed
    .replace(/_/g, " ")
    .replace(/(?<=[a-zA-Z])-(?=[a-zA-Z])/g, " ")
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

export interface TitleCaseProps {
  text?: string | null;
  className?: string;
  style?: CSSProperties;
}

/** Renders a string with the titleCase regex transform (no data mutation). */
export const TitleCase = ({ text, className, style }: TitleCaseProps) => {
  const result = titleCase(text);
  if (!result) return null;
  return (
    <span className={className} style={style}>
      {result}
    </span>
  );
};

export default TitleCase;