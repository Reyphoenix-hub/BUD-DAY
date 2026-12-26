import { ArrowRight } from 'lucide-react';
import { ThemeMotif, WashiTape } from '@/src/components/ScrapbookDecor';

interface WelcomeScreenProps {
  isExiting: boolean;
  onEnter: () => void;
}

export function WelcomeScreen({ isExiting, onEnter }: WelcomeScreenProps) {
  return (
    <main
      className={`paper-canvas relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-10 sm:px-10 ${
        isExiting ? 'animate-cover-exit pointer-events-none' : ''
      }`}
      aria-label="BUD-DAY Welcome"
    >
      {/* Subtle layered stationery backdrop sheets behind the cover */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative flex w-full max-w-[440px] items-center justify-center sm:max-w-[500px]"
      >
        <div
          className="absolute inset-0 -translate-x-2.5 translate-y-2.5 rotate-[-2.2deg] rounded-[12px] border border-[var(--bd-border)] bg-[var(--bd-surface-secondary)] opacity-85 shadow-[var(--bd-shadow-sm)] sm:-translate-x-4 sm:translate-y-4"
        />
        <div
          className="absolute inset-0 translate-x-2 translate-y-1.5 rotate-[1.8deg] rounded-[12px] border border-[var(--bd-border)] bg-[var(--bd-surface-primary)] opacity-80 shadow-[var(--bd-shadow-sm)] sm:translate-x-3.5 sm:translate-y-2.5"
        />

        {/* Primary scrapbook cover card (pointer-events re-enabled inside) */}
        <div className="paper-parchment paper-silhouette pointer-events-auto relative z-10 flex w-full flex-col items-center px-7 pb-10 pt-11 text-center sm:px-12 sm:pb-12 sm:pt-14">
          <WashiTape className="absolute -top-2 left-1/2 -translate-x-1/2 -rotate-[1.5deg]" />

          {/* Tiny handwritten top annotation */}
          <span className="font-hand text-xl leading-none text-[var(--bd-text-muted)] sm:text-2xl">
            kept with care
          </span>

          {/* Theme-aware subtle cover emblem */}
          <div className="mt-5 flex items-center justify-center text-[var(--bd-accent-strong)]">
            <ThemeMotif className="h-16 w-16 sm:h-20 sm:w-20" />
          </div>

          {/* Primary branding */}
          <h1 className="font-display mt-5 text-[clamp(2.65rem,9vw,4rem)] font-medium leading-[1.02] tracking-[0.04em] text-[var(--bd-text-primary)]">
            BUD-DAY
          </h1>

          {/* Restrained hairline divider */}
          <div
            aria-hidden="true"
            className="my-5 h-px w-16 bg-[var(--bd-border-strong)]"
          />

          {/* Short welcoming line */}
          <p className="max-w-[30ch] text-[15px] leading-relaxed text-[var(--bd-text-secondary)] sm:text-base">
            A quiet personal journal for remembering birthdays and the people
            who matter to you.
          </p>

          {/* Single clear primary action */}
          <button
            type="button"
            onClick={onEnter}
            disabled={isExiting}
            className="press-tactile mt-9 inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center gap-2.5 rounded-[10px] bg-[var(--bd-btn-bg)] px-6 py-3 text-sm font-semibold tracking-[0.08em] text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer disabled:opacity-80"
          >
            <span>ENTER BUD-DAY</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
}
