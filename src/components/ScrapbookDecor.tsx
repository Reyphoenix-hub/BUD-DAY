import { useTheme } from '@/src/features/themes/ThemeContext';

/**
 * Restrained theme-aware decorative motif for the Welcome cover and subtle highlights.
 * Pure inline vector line art — zero external images, minimal visual weight.
 */
export function ThemeMotif({ className = '' }: { className?: string }) {
  const { themeId } = useTheme();

  if (themeId === 'greenhouse') {
    return (
      <svg
        viewBox="0 0 80 80"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M40 70 C40 48 40 28 40 12"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M40 52 C28 48 22 39 24 28 C34 29 40 38 40 52 Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M40 40 C52 36 58 27 56 16 C46 17 40 26 40 40 Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.08"
        />
      </svg>
    );
  }

  if (themeId === 'postcard') {
    return (
      <svg
        viewBox="0 0 80 80"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="16"
          y="22"
          width="48"
          height="36"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="3 2"
        />
        <path
          d="M16 24 L40 43 L64 24"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="54" cy="49" r="3" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }

  if (themeId === 'midnight') {
    return (
      <svg
        viewBox="0 0 80 80"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M47 18 A20 20 0 1 0 60 51 A15 15 0 1 1 47 18 Z"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M54 24 L55.4 28.6 L60 30 L55.4 31.4 L54 36 L52.6 31.4 L48 30 L52.6 28.6 Z"
          fill="currentColor"
          fillOpacity="0.7"
        />
        <circle cx="26" cy="22" r="1.5" fill="currentColor" fillOpacity="0.6" />
      </svg>
    );
  }

  if (themeId === 'archive') {
    return (
      <svg
        viewBox="0 0 80 80"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M24 20 H56 V62 L40 52 L24 62 Z"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="currentColor"
          fillOpacity="0.08"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="36" r="6" stroke="currentColor" strokeWidth="1.1" />
        <line x1="40" y1="26" x2="40" y2="46" stroke="currentColor" strokeWidth="1" strokeOpacity="0.5" />
      </svg>
    );
  }

  // Default: The Keepsake — delicate wax-seal ribbon / pressed bloom outline
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="40"
        cy="40"
        r="21"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="2 2.5"
      />
      <circle
        cx="40"
        cy="40"
        r="14"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.09"
      />
      <path
        d="M40 31 L42.4 37.6 L49 40 L42.4 42.4 L40 49 L37.6 42.4 L31 40 L37.6 37.6 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Small piece of translucent washi tape used sparingly on scrapbook highlights.
 */
export function WashiTape({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`paper-tape block h-4 w-16 rounded-[1px] pointer-events-none ${className}`}
    />
  );
}
