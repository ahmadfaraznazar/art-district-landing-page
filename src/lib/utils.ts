/**
 * Generic utility functions.
 */

/**
 * Merge class names, filtering out falsy values.
 * A lightweight alternative to clsx + tailwind-merge.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Truncate a string to a maximum length.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Generate a simple unique ID (for mock data).
 * Not suitable for production — use UUID or DB-generated IDs.
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Capitalize the first letter of a string.
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Format a number with commas.
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

/**
 * Format a number in compact human-readable notation (e.g. 5830 -> "5.8k", 1200000 -> "1.2m").
 */
export function formatCompactNumber(num: number): string {
  if (!num || isNaN(num)) return '0';
  if (Math.abs(num) < 1000) return num.toLocaleString('en-US');

  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num).toLowerCase();
}

/**
 * Sleep for a given number of milliseconds (mock async operations).
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Formats a phone number with country code for UI display (without spaces, e.g. "+923104114244").
 * Handles edge cases:
 * - Missing phone or countryCode
 * - Phone number already starting with '+' or country code digits
 * - Leading zeros in local phone numbers (e.g., UAE '0501234567' -> '+971501234567')
 * - Country codes with or without leading '+'
 */
export function formatPhoneWithCountryCode(
  phone?: string | null,
  countryCode?: string | null,
): string {
  if (!phone || !phone.trim()) return "";
  const trimmedPhone = phone.trim();

  // If phone already starts with '+', remove any interior whitespace
  if (trimmedPhone.startsWith("+")) {
    return trimmedPhone.replace(/\s+/g, "");
  }

  // If phone starts with '00', convert to '+'
  if (trimmedPhone.startsWith("00")) {
    return `+${trimmedPhone.slice(2).replace(/\s+/g, "")}`;
  }

  const cleanDigits = trimmedPhone.replace(/[\s\-()]/g, "");

  if (countryCode && countryCode.trim()) {
    const rawCc = countryCode.trim().replace(/\s+/g, "");
    const formattedCc = rawCc.startsWith("+") ? rawCc : `+${rawCc}`;
    const ccDigits = formattedCc.replace(/\D/g, "");

    // Check if subscriber already starts with the country code digits (e.g. 971501234567)
    if (
      ccDigits &&
      cleanDigits.startsWith(ccDigits) &&
      cleanDigits.length > ccDigits.length + 5
    ) {
      const subscriber = cleanDigits.slice(ccDigits.length).replace(/^0+/, "");
      return `${formattedCc}${subscriber}`;
    }

    const subscriber = cleanDigits.replace(/^0+/, "");
    return `${formattedCc}${subscriber || cleanDigits}`;
  }

  // Fallback: If no country code, but standard 9/10 digit UAE mobile starting with 05 or 5
  if (cleanDigits.startsWith("05") && cleanDigits.length === 10) {
    return `+971${cleanDigits.slice(1)}`;
  }
  if (cleanDigits.startsWith("5") && cleanDigits.length === 9) {
    return `+971${cleanDigits}`;
  }

  return cleanDigits;
}


