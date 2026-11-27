import Link from "next/link";
import {
  ArrowLeftRight,
  Bell,
  Calendar,
  Clock,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatTimeAgo(input: string): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return input;
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString();
}

export interface NotificationItemProps {
  id?: string;
  title: string;
  message: string;
  createdAt: string;
  href: string;
  type?: "leave" | "attendance" | "swap" | "system" | string;
  unread?: boolean;
  compact?: boolean;
  isLast?: boolean;
  onRead?: () => void;
}

const DEFAULT_TYPE_CONFIG: { icon: LucideIcon; bg: string; color: string } = {
  icon: Bell,
  bg: "bg-[#FDECE9]",
  color: "text-[#B85C38]",
};

const TYPE_CONFIG: Record<
  string,
  { icon: LucideIcon; bg: string; color: string }
> = {
  leave: {
    icon: Calendar,
    bg: "bg-[#F6F2E9]",
    color: "text-gold-deep",
  },
  attendance: {
    icon: Clock,
    bg: "bg-[#E7F5ED]",
    color: "text-[#1D6F42]",
  },
  swap: {
    icon: ArrowLeftRight,
    bg: "bg-[#F3EFF8]",
    color: "text-[#6E48AA]",
  },
  system: {
    icon: ShieldCheck,
    bg: "bg-[#EBF1FA]",
    color: "text-[#2C4E86]",
  },
  default: DEFAULT_TYPE_CONFIG,
};

export function NotificationItem({
  title,
  message,
  createdAt,
  href,
  type = "default",
  unread = true,
  compact = false,
  isLast = false,
  onRead,
}: NotificationItemProps) {
  const normType = (type || "").toLowerCase();
  const config = TYPE_CONFIG[normType] ?? DEFAULT_TYPE_CONFIG;
  const Icon = config.icon;
  const timeAgo = formatTimeAgo(createdAt);

  return (
    <Link
      href={href}
      onClick={onRead}
      className={cn(
        "group relative flex items-start transition-[transform,background-color] duration-150 active:scale-[0.99]",
        unread
          ? "bg-[#FDFCF9] hover:bg-[#F9F6F0]"
          : "bg-white hover:bg-canvas-subtle",
        compact ? "p-3.5" : "p-4 sm:p-4.5",
      )}
    >
      {/* 34x34 squircle icon wrap matching mobile app */}
      <div
        className={cn(
          "flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] mr-3 mt-0.5 transition-transform group-hover:scale-105",
          config.bg,
          config.color,
        )}
      >
        <Icon size={16} />
      </div>

      {/* Content Column */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span
            className={cn(
              "text-[13px] text-navy truncate",
              unread ? "font-bold" : "font-semibold",
            )}
          >
            {title}
          </span>
          <span className="text-[11px] font-medium text-slate shrink-0">
            {timeAgo}
          </span>
        </div>

        <p className="m-0 text-[12px] text-slate leading-[18px] line-clamp-2">
          {message}
        </p>
      </div>

      {/* Unread indicator gold dot matching mobile app */}
      {unread && (
        <span
          className="ml-2.5 mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold shadow-2xs"
          aria-label="Unread notification"
        />
      )}

      {/* Hairline Divider inset after icon (left: 58px) */}
      {!isLast && (
        <span className="absolute bottom-0 left-[58px] right-3 h-px bg-border-warm/80 pointer-events-none" />
      )}
    </Link>
  );
}
