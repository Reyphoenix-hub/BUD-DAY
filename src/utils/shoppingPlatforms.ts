import type { ShoppingPlatformId } from '@/src/types';

export interface ShoppingPlatformConfig {
  id: ShoppingPlatformId;
  name: string;
  homepageUrl: string;
  /** Verified direct search URL builder when reliably supported; omitted to safely open homepageUrl */
  buildSearchUrl?: (encodedQuery: string) => string;
  brandColor: string;
  accentBg: string;
  shortTag: string;
}

/**
 * Central source of truth for the exact 6 BUD-DAY shopping platforms and supplied domains.
 * Search URL patterns are only included where standard query-parameter search is reliable.
 */
export const SHOPPING_PLATFORMS: ShoppingPlatformConfig[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    homepageUrl: 'https://www.amazon.in/',
    buildSearchUrl: (q) => `https://www.amazon.in/s?k=${q}`,
    brandColor: '#D97706',
    accentBg: 'rgba(217, 119, 6, 0.14)',
    shortTag: 'Everyday & books',
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    homepageUrl: 'https://www.flipkart.com/',
    buildSearchUrl: (q) => `https://www.flipkart.com/search?q=${q}`,
    brandColor: '#2563EB',
    accentBg: 'rgba(37, 99, 235, 0.14)',
    shortTag: 'Gadgets & gifts',
  },
  {
    id: 'myntra',
    name: 'Myntra',
    homepageUrl: 'https://www.myntra.com/',
    brandColor: '#E11D48',
    accentBg: 'rgba(225, 29, 72, 0.13)',
    shortTag: 'Fashion & style',
  },
  {
    id: 'meesho',
    name: 'Meesho',
    homepageUrl: 'https://www.meesho.com/',
    brandColor: '#9333EA',
    accentBg: 'rgba(147, 51, 234, 0.13)',
    shortTag: 'Budget finds',
  },
  {
    id: 'blinkit',
    name: 'Blinkit',
    homepageUrl: 'https://blinkit.com/',
    buildSearchUrl: (q) => `https://blinkit.com/s/?q=${q}`,
    brandColor: '#CA8A04',
    accentBg: 'rgba(202, 138, 4, 0.16)',
    shortTag: 'Quick delivery',
  },
  {
    id: 'zepto',
    name: 'Zepto',
    homepageUrl: 'https://www.zepto.com/',
    brandColor: '#6D28D9',
    accentBg: 'rgba(109, 40, 217, 0.14)',
    shortTag: 'Instant treats',
  },
];

export const PLATFORM_MAP: Record<ShoppingPlatformId, ShoppingPlatformConfig> =
  SHOPPING_PLATFORMS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ShoppingPlatformId, ShoppingPlatformConfig>
  );

export function getPlatformDestination(
  platformId: ShoppingPlatformId,
  rawQuery: string
): { url: string; usedDirectSearch: boolean; platform: ShoppingPlatformConfig } {
  const platform = PLATFORM_MAP[platformId];
  const trimmed = rawQuery.trim();
  if (!trimmed || !platform.buildSearchUrl) {
    return {
      url: platform.homepageUrl,
      usedDirectSearch: false,
      platform,
    };
  }
  const encoded = encodeURIComponent(trimmed);
  return {
    url: platform.buildSearchUrl(encoded),
    usedDirectSearch: true,
    platform,
  };
}

/**
 * Validates optional user-provided URLs so only http/https links can be opened.
 */
export function sanitizeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
