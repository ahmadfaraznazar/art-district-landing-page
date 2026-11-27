"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TitleCase, titleCase } from "@/components/atoms/TitleCase";
import { Badge, type BadgeVariant } from "@/components/atoms/Badge";

export type PillTone =
  | "gold"
  | "green"
  | "red"
  | "blue"
  | "orange"
  | "purple"
  | "neutral";

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  /** Explicit tone. When omitted, `status` is mapped via toneForStatus. */
  tone?: PillTone;
  /** Human readable status text — displayed by default. */
  status?: string;
  /** Renders text with uppercase styling. */
  uppercase?: boolean;
  className?: string;
  children?: ReactNode;
}

const TONE_TO_BADGE_VARIANT: Record<PillTone, BadgeVariant> = {
  gold: "gold",
  green: "green",
  red: "red",
  blue: "blue",
  orange: "coral",
  purple: "purple",
  neutral: "slate",
};

const STATUS_TONE: Record<PillTone, string[]> = {
  green: [
    "Active",
    "Published",
    "Approved",
    "approved",
    "Present",
    "On Time",
    "Checked In",
    "Within Geofence",
    "Bound · Locked",
  ],
  gold: [
    "Scheduled",
    "Running",
    "In Review",
    "Pending",
    "Upcoming",
    "pending",
    "Late",
    "Half Day",
    "Late Arrival",
  ],
  red: [
    "Overdue",
    "Blocked",
    "Rejected",
    "Cancelled",
    "rejected",
    "Paused",
    "No show",
    "Absent",
    "Needs Reset",
  ],
  orange: [
    "Missed Punch",
    "Missed Check Out",
    "Missed Check In",
    "Missed Check-in",
    "Missed Check-out",
    "Outside Geofence",
  ],
  blue: [
    "Draft",
    "Pending Approval",
    "Pending TL Approval",
    "Pending Manager Approval",
    "Location Pending",
    "Leave",
    "Holiday",
    "Off Day",
  ],
  purple: ["OT", "Overtime", "Over Time", "Exempt (Multi-Device)"],
  neutral: ["Unbound (Web Only)"],
};

const DEFAULT_TONE: PillTone = "neutral";

/** Maps an HRMS status string to a design tone (:gold, :green, :red, :blue, :neutral). */
export function toneForStatus(status: string): PillTone {
  const normalized = status.toLowerCase();
  const found = (Object.keys(STATUS_TONE) as PillTone[]).find((tone) =>
    STATUS_TONE[tone].some((s) => s.toLowerCase() === normalized)
  );
  return found ?? DEFAULT_TONE;
}

/**
 * Status Pill: Token-aligned status indicator backed by Badge.
 */
export const Pill = ({
  tone,
  status,
  uppercase = false,
  className,
  children,
  ...props
}: PillProps) => {
  const resolvedTone: PillTone =
    tone ?? (status ? toneForStatus(titleCase(status)) : "neutral");
  const badgeVariant = TONE_TO_BADGE_VARIANT[resolvedTone];

  return (
    <Badge
      variant={badgeVariant}
      className={cn(
        uppercase && "uppercase tracking-[0.06em] text-[10px]",
        className
      )}
      {...props}
    >
      {children ?? (status ? <TitleCase text={status} /> : null)}
    </Badge>
  );
};
