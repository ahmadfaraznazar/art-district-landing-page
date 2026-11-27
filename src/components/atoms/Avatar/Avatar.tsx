/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showStatusDot?: boolean;
  status?: 'active' | 'present' | 'away' | 'leave' | 'offline';
  /** Slack-style status emoji displayed as a badge on avatar (e.g. 🏢, 📅, 🏠) */
  statusEmoji?: string | null;
  /** Accessible label or title for status */
  statusText?: string | null;
  className?: string;
}

const sizeStyles = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-[13px]',
  lg: 'h-12 w-12 text-[14px]',
  xl: 'h-14 w-14 text-[16px]',
};

const sizePixelMap: Record<NonNullable<AvatarProps['size']>, number> = {
  xs: 48,
  sm: 64,
  md: 80,
  lg: 96,
  xl: 112,
};

/**
 * Optimizes Cloudinary avatar image delivery:
 * Injects width, height, face gravity crop, auto compression, and modern format (WebP/AVIF).
 * Non-Cloudinary or already-transformed URLs pass through untouched.
 */
export function getOptimizedAvatarUrl(
  url?: string | null,
  targetPixels = 80,
): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (trimmed.includes('res.cloudinary.com') && trimmed.includes('/upload/')) {
    if (trimmed.includes('/upload/w_') || trimmed.includes('/upload/c_')) {
      return trimmed;
    }
    return trimmed.replace(
      '/upload/',
      `/upload/w_${targetPixels},h_${targetPixels},c_fill,g_face,q_auto,f_auto/`,
    );
  }

  return trimmed;
}

const statusDotColors = {
  active: 'bg-[#2F7D5C] ring-white',
  present: 'bg-[#2F7D5C] ring-white',
  away: 'bg-[#B85C38] ring-white',
  leave: 'bg-[#3B5A8C] ring-white',
  offline: 'bg-[#9A9FAE] ring-white',
};

interface AvatarPalette {
  bg: string;
  text: string;
}

const DEFAULT_PALETTE: AvatarPalette = {
  bg: 'bg-gold-bg border-[#E8D5B5]',
  text: 'text-gold-deep',
};

const AVATAR_PALETTES: AvatarPalette[] = [
  { bg: 'bg-emerald-50 border-emerald-200/90', text: 'text-emerald-700' },
  { bg: 'bg-blue-50 border-blue-200/90', text: 'text-blue-700' },
  { bg: 'bg-indigo-50 border-indigo-200/90', text: 'text-indigo-700' },
  { bg: 'bg-amber-50 border-amber-200/90', text: 'text-amber-800' },
  { bg: 'bg-rose-50 border-rose-200/90', text: 'text-rose-700' },
  { bg: 'bg-purple-50 border-purple-200/90', text: 'text-purple-700' },
  { bg: 'bg-teal-50 border-teal-200/90', text: 'text-teal-700' },
  { bg: 'bg-sky-50 border-sky-200/90', text: 'text-sky-700' },
  { bg: 'bg-stone-100 border-stone-200/90', text: 'text-stone-700' },
  DEFAULT_PALETTE,
];

function getAvatarPalette(name: string): AvatarPalette {
  if (!name) return DEFAULT_PALETTE;
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index] ?? DEFAULT_PALETTE;
}

function getInitials(name: string): string {
  if (!name) return '??';
  return name
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function Avatar({
  src,
  name,
  size = 'md',
  showStatusDot = false,
  status = 'active',
  statusEmoji,
  statusText,
  className,
}: AvatarProps) {
  const initials = getInitials(name);
  const palette = getAvatarPalette(name);
  const [prevSrc, setPrevSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  if (prevSrc !== src) {
    setPrevSrc(src);
    setFailed(false);
  }

  const dotSizeClass =
    size === 'xs'
      ? 'h-1.5 w-1.5'
      : size === 'sm'
      ? 'h-2 w-2'
      : size === 'lg' || size === 'xl'
      ? 'h-3.5 w-3.5'
      : 'h-2.5 w-2.5';

  const optimizedSrc = getOptimizedAvatarUrl(src, sizePixelMap[size] || 80);

  const avatarElement =
    optimizedSrc && !failed ? (
      <img
        src={optimizedSrc}
        alt={name}
        onError={() => setFailed(true)}
        loading="lazy"
        decoding="async"
        className={cn(
          'rounded-full object-cover ring-2 ring-white shadow-xs',
          sizeStyles[size],
          className
        )}
      />
    ) : (
      <div
        className={cn(
          'rounded-full flex items-center justify-center font-sans font-medium tracking-tight select-none shadow-xs border',
          palette.bg,
          palette.text,
          'ring-2 ring-white',
          sizeStyles[size],
          className
        )}
        aria-label={name}
      >
        {initials}
      </div>
    );

  if (!showStatusDot && !statusEmoji) {
    return avatarElement;
  }

  return (
    <div className="relative inline-flex shrink-0">
      {avatarElement}
      {statusEmoji || statusText ? (
        <span
          className={cn(
            'absolute rounded-full ring-2 ring-white z-10',
            size === 'xs' || size === 'sm' ? 'h-2 w-2 bottom-0 right-0' : 'h-2.5 w-2.5 bottom-0 right-0',
            (statusText || statusEmoji || '').toLowerCase().includes('meet')
              ? 'bg-amber-500'
              : (statusText || statusEmoji || '').toLowerCase().includes('dev')
                ? 'bg-blue-500'
                : 'bg-emerald-500',
          )}
          title={statusText || undefined}
        />
      ) : showStatusDot ? (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full ring-2',
            dotSizeClass,
            statusDotColors[status] || statusDotColors.offline
          )}
        />
      ) : null}
    </div>
  );
}

export { Avatar, type AvatarProps };

