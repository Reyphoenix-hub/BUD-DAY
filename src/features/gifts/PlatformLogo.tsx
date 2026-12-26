import type { ShoppingPlatformId } from '@/src/types';

interface PlatformLogoProps {
  id: ShoppingPlatformId;
  className?: string;
}

/**
 * Clean, recognizable monogram emblems for the 6 exact BUD-DAY shopping platforms.
 */
export function PlatformLogo({ id, className = 'h-7 w-7' }: PlatformLogoProps) {
  switch (id) {
    case 'amazon':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#232F3E" />
          <text
            x="16"
            y="19"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, serif"
            fontWeight="700"
            fontSize="16"
          >
            a
          </text>
          <path
            d="M8.5 22.5 Q16 26.8 23.5 21.8"
            fill="none"
            stroke="#FF9900"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M21.8 20.9 L24.2 21.7 L22.8 23.9"
            fill="none"
            stroke="#FF9900"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'flipkart':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#2874F0" />
          <text
            x="16.5"
            y="22.5"
            textAnchor="middle"
            fill="#FFE500"
            fontFamily="sans-serif"
            fontStyle="italic"
            fontWeight="800"
            fontSize="19"
          >
            f
          </text>
        </svg>
      );

    case 'myntra':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#FFF1F4" />
          <path
            d="M7 22.5 L11.5 10 L16 18 L20.5 10 L25 22.5"
            fill="none"
            stroke="#FF3F6C"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'meesho':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#570D48" />
          <text
            x="16"
            y="21.5"
            textAnchor="middle"
            fill="#F5B7D9"
            fontFamily="sans-serif"
            fontWeight="700"
            fontSize="16"
          >
            m
          </text>
        </svg>
      );

    case 'blinkit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#F8CB46" />
          <text
            x="16"
            y="22"
            textAnchor="middle"
            fill="#1C1C1C"
            fontFamily="sans-serif"
            fontWeight="800"
            fontSize="16"
          >
            b
          </text>
        </svg>
      );

    case 'zepto':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#3B006A" />
          <path
            d="M11 11 H21 L12 21 H21"
            fill="none"
            stroke="#FF3269"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
