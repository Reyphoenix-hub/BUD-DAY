/**
 * Subtle decorative botanical sprigs placed along the outer edges of the
 * "People to remember" area. Delicate stems with pastel-red / dusty-coral leaves.
 * Purely decorative: pointer-events-none, aria-hidden, restrained, and responsive.
 */
export function BotanicalEdgeDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-x-clip overflow-y-visible select-none"
    >
      {/* Top-right delicate coral sprig framing the friends heading */}
      <svg
        viewBox="0 0 110 150"
        fill="none"
        className="absolute -right-5 -top-7 h-20 w-16 opacity-[0.42] dark:opacity-[0.34] sm:-right-8 sm:-top-8 sm:h-28 sm:w-22 lg:-right-11 lg:-top-6 lg:h-32 lg:w-24"
      >
        {/* Natural curved stem */}
        <path
          d="M96 142 C82 106, 68 72, 42 26"
          stroke="currentColor"
          className="text-[#8E6F64] dark:text-[#A89288]"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M72 88 C58 84, 46 86, 34 92"
          stroke="currentColor"
          className="text-[#8E6F64] dark:text-[#A89288]"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M60 58 C69 47, 79 41, 90 38"
          stroke="currentColor"
          className="text-[#8E6F64] dark:text-[#A89288]"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Delicate pastel red / dusty coral leaves */}
        <path
          d="M42 26 C31 18, 22 10, 26 6 C35 9, 43 16, 42 26 Z"
          fill="#E58B84"
        />
        <path
          d="M46 34 C32 31, 20 35, 16 42 C28 45, 40 42, 46 34 Z"
          fill="#ECAAA2"
        />
        <path
          d="M52 44 C56 30, 64 21, 73 20 C72 30, 64 41, 52 44 Z"
          fill="#DC827A"
        />
        <path
          d="M84 40 C86 28, 94 22, 102 22 C100 32, 93 40, 84 40 Z"
          fill="#F0B5AE"
        />
        <path
          d="M64 66 C50 61, 38 64, 32 71 C43 75, 56 73, 64 66 Z"
          fill="#E48F88"
        />
        <path
          d="M36 91 C24 89, 14 95, 12 103 C23 104, 33 99, 36 91 Z"
          fill="#DF867F"
        />
        <path
          d="M78 100 C88 89, 98 86, 105 90 C99 99, 89 104, 78 100 Z"
          fill="#EDA79F"
        />
        <path
          d="M88 122 C74 118, 64 123, 60 130 C71 133, 82 129, 88 122 Z"
          fill="#E58B84"
          fillOpacity="0.82"
        />
      </svg>

      {/* Left-edge small trailing sprig (hidden on narrow mobile to keep cards clean) */}
      <svg
        viewBox="0 0 88 126"
        fill="none"
        className="hidden sm:block absolute -left-8 top-44 h-24 w-16 opacity-[0.34] dark:opacity-[0.28] lg:-left-11 lg:top-40 lg:h-28 lg:w-20"
      >
        <path
          d="M8 118 C18 86, 30 56, 52 18"
          stroke="currentColor"
          className="text-[#8E6F64] dark:text-[#A89288]"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M28 68 C40 64, 52 65, 62 71"
          stroke="currentColor"
          className="text-[#8E6F64] dark:text-[#A89288]"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M52 18 C61 12, 68 8, 72 13 C68 20, 59 23, 52 18 Z"
          fill="#E58B84"
        />
        <path
          d="M44 34 C33 27, 23 26, 19 32 C26 39, 37 40, 44 34 Z"
          fill="#EDABA3"
        />
        <path
          d="M37 49 C49 44, 60 46, 65 53 C55 57, 44 55, 37 49 Z"
          fill="#DC827A"
        />
        <path
          d="M60 70 C69 66, 77 69, 80 76 C71 78, 63 76, 60 70 Z"
          fill="#EFAEA6"
        />
        <path
          d="M24 88 C14 82, 6 84, 3 91 C10 96, 19 95, 24 88 Z"
          fill="#E48F88"
          fillOpacity="0.88"
        />
      </svg>

      {/* Bottom-right soft small accent sprig near end of friends list */}
      <svg
        viewBox="0 0 80 96"
        fill="none"
        className="hidden md:block absolute -right-8 bottom-4 h-20 w-16 opacity-[0.3] dark:opacity-[0.25] lg:-right-10"
      >
        <path
          d="M70 90 C58 66, 48 44, 28 16"
          stroke="currentColor"
          className="text-[#8E6F64] dark:text-[#A89288]"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M28 16 C20 12, 14 8, 17 4 C24 6, 30 11, 28 16 Z"
          fill="#E58B84"
        />
        <path
          d="M36 28 C25 27, 17 31, 14 37 C23 39, 32 36, 36 28 Z"
          fill="#ECAAA2"
        />
        <path
          d="M44 42 C51 32, 60 28, 67 31 C62 39, 53 44, 44 42 Z"
          fill="#DC827A"
        />
        <path
          d="M56 64 C44 62, 35 66, 32 73 C42 75, 51 71, 56 64 Z"
          fill="#E89A92"
        />
      </svg>
    </div>
  );
}
