import { ArrowLeft } from 'lucide-react';
import { PaperSurface } from './PaperSurface';

interface SectionPlaceholderProps {
  title: string;
  plannedFor: string;
  summary: string;
  upcomingItems?: string[];
  onBack: () => void;
}

export function SectionPlaceholder({
  title,
  plannedFor,
  summary,
  upcomingItems,
  onBack,
}: SectionPlaceholderProps) {
  return (
    <section className="animate-unveil mx-auto w-full max-w-2xl px-4 pb-28 pt-5 sm:px-6 sm:pt-8">
      <button
        type="button"
        onClick={onBack}
        className="press-tactile mb-6 inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to home</span>
      </button>

      <PaperSurface
        variant="parchment"
        silhouette="primary"
        className="p-6 sm:p-8"
      >
        <p className="text-xs font-medium tracking-wide text-[var(--bd-text-muted)]">
          {plannedFor}
        </p>
        <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] text-balance sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-[var(--bd-text-secondary)]">
          {summary}
        </p>

        {upcomingItems && upcomingItems.length > 0 && (
          <div className="mt-6 border-t border-[var(--bd-border-subtle)] pt-5">
            <h2 className="text-xs font-semibold text-[var(--bd-text-muted)]">
              Planned for this page
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--bd-text-primary)]">
              {upcomingItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 border-b border-[var(--bd-border-subtle)] pb-2 last:border-b-0 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--bd-accent-strong)] opacity-70"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PaperSurface>
    </section>
  );
}
