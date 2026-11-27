/**
 * Application-wide constants.
 */

export const APP_NAME = 'AX Properties';
export const APP_DESCRIPTION = 'Exclusive Real Estate Events & VIP Invitations';
export const APP_VERSION = '0.1.0';

/** Pagination defaults */
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

/** API configuration */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1'
).replace(/\/+$/, '');
export const API_VERSION = 'v1';

/** Date/time format defaults */
export const DATE_FORMAT = 'MMM dd, yyyy';
export const DATETIME_FORMAT = 'MMM dd, yyyy HH:mm';
export const TIME_FORMAT = 'HH:mm';

/** Debounce delay for search inputs (ms) */
export const SEARCH_DEBOUNCE_MS = 300;
