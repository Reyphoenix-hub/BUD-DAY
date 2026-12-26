import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { ChecklistMilestoneRecord } from '@/src/types';
import type { ChecklistCategoryDefinition } from '@/src/utils/achievements';

interface LittleThingsChecklistDrawerProps {
  categories: ChecklistCategoryDefinition[];
  recentCompletions: ChecklistMilestoneRecord[];
  onDismissCompletionNotice: () => void;
}

/**
 * Distinct, badge-free Personal Achievement Checklist drawer inside the Achievements universe.
 * Displays strictly ONE next milestone per independent category (increments of 10).
 */
export function LittleThingsChecklistDrawer({
  categories,
  recentCompletions,
  onDismissCompletionNotice,
}: LittleThingsChecklistDrawerProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section
      aria-labelledby="bd-little-things-title"
      className="relative overflow-hidden rounded-[20px] border backdrop-blur-xl"
      style={{
        background: 'var(--cs-surface-drawer)',
        borderColor: 'rgba(114, 213, 245, 0.22)',
        boxShadow: '0 18px 48px rgba(0, 0, 0, 0.42)',
      }}
    >
      {/* Drawer Header / Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="bd-little-things-panel"
        className="press-tactile flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/[0.03] sm:px-7 cursor-pointer"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--cs-cyan)]">
            Personal Checklist
          </p>
          <h2
            id="bd-little-things-title"
            className="font-display mt-0.5 text-2xl font-medium text-[var(--cs-text)] sm:text-[28px]"
          >
            Little Things Remembered
          </h2>
          <p className="mt-0.5 text-sm text-[var(--cs-text-muted)]">
            Small details. Meaningful connections.
          </p>
        </div>

        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[var(--cs-text-muted)]"
          aria-hidden="true"
        >
          {isOpen ? (
            <ChevronUp className="h-4.5 w-4.5" />
          ) : (
            <ChevronDown className="h-4.5 w-4.5" />
          )}
        </span>
      </button>

      {isOpen && (
        <div
          id="bd-little-things-panel"
          className="border-t border-white/10 px-5 pb-6 pt-5 sm:px-7"
        >
          {/* Subtle completion confirmation banner when a milestone just advanced */}
          {recentCompletions.length > 0 && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-[12px] border border-[rgba(114,213,245,0.35)] bg-[rgba(114,213,245,0.1)] px-4 py-3 text-xs text-[var(--cs-text)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="animate-check-pop flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--cs-cyan)] text-[#071422]">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                </span>
                <span className="truncate">
                  {recentCompletions.length === 1
                    ? `Milestone reached (${recentCompletions[0].threshold} people). Advanced to the next step.`
                    : `${recentCompletions.length} checklist milestones reached.`}
                </span>
              </div>
              <button
                type="button"
                onClick={onDismissCompletionNotice}
                className="shrink-0 text-[11px] font-medium text-[var(--cs-cyan)] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Strictly ONE next milestone row per independent category — zero badges */}
          <ul className="divide-y divide-white/[0.08]">
            {categories.map((cat) => {
              const pct = Math.min(
                100,
                Math.round((cat.count / cat.nextTarget) * 100)
              );
              const justCompleted = recentCompletions.some(
                (r) => r.categoryId === cat.id
              );

              return (
                <li key={cat.id} className="py-5 first:pt-1 last:pb-1">
                  <div className="flex items-start gap-3.5">
                    {/* Simple checklist indicator (NOT a badge or medal) */}
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border ${
                        justCompleted
                          ? 'animate-check-pop border-[var(--cs-cyan)] bg-[var(--cs-cyan)] text-[#071422]'
                          : 'border-white/25 bg-white/[0.03] text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--cs-text)]">
                          {cat.title}
                        </h3>
                        <span className="text-sm font-medium tabular-nums text-[var(--cs-cyan)]">
                          {cat.count} / {cat.nextTarget} people
                        </span>
                      </div>

                      <p className="mt-1 text-[15px] leading-snug text-[var(--cs-text-muted)]">
                        {cat.descriptionTemplate(cat.nextTarget)}
                      </p>

                      {/* Clean calm progress bar (cyan/blue atmospheric tone, distinct from coral badges) */}
                      <div
                        className="mt-3 h-[7px] w-full overflow-hidden rounded-full bg-white/[0.09]"
                        role="progressbar"
                        aria-label={cat.title}
                        aria-valuenow={cat.count}
                        aria-valuemin={0}
                        aria-valuemax={cat.nextTarget}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out"
                          style={{
                            width: `${pct}%`,
                            background:
                              'linear-gradient(90deg, rgba(84, 152, 240, 0.92) 0%, var(--cs-cyan) 100%)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
