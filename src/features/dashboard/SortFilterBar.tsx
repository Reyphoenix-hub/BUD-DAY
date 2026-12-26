import { useState } from 'react';
import { ArrowUpDown, SlidersHorizontal, X } from 'lucide-react';
import type { BirthdayPeriodFilter, FriendSortOption } from '@/src/types';

interface SortFilterBarProps {
  sortBy: FriendSortOption;
  onSortChange: (next: FriendSortOption) => void;
  period: BirthdayPeriodFilter;
  onPeriodChange: (next: BirthdayPeriodFilter) => void;
  availableRelationships: string[];
  selectedRelationship: string | null;
  onRelationshipChange: (next: string | null) => void;
  availableTags: string[];
  selectedTag: string | null;
  onTagChange: (next: string | null) => void;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
}

const PERIOD_LABELS: { id: BirthdayPeriodFilter; label: string }[] = [
  { id: 'all', label: 'All Birthdays' },
  { id: 'next7', label: 'Upcoming 7 Days' },
  { id: 'next30', label: 'Upcoming 30 Days' },
  { id: 'this_month', label: 'This Month' },
  { id: 'today', label: 'Today' },
];

export function SortFilterBar({
  sortBy,
  onSortChange,
  period,
  onPeriodChange,
  availableRelationships,
  selectedRelationship,
  onRelationshipChange,
  availableTags,
  selectedTag,
  onTagChange,
  hasActiveFilters,
  onClearAllFilters,
}: SortFilterBarProps) {
  const [panelOpen, setPanelOpen] = useState(false);

  const activeFilterCount =
    (period !== 'all' ? 1 : 0) +
    (selectedRelationship ? 1 : 0) +
    (selectedTag ? 1 : 0);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-expanded={panelOpen}
            className={`press-tactile inline-flex min-h-[42px] items-center gap-2 rounded-[9px] border px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              panelOpen || activeFilterCount > 0
                ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="tabular-nums opacity-80">
                ({activeFilterCount})
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearAllFilters}
              className="press-tactile inline-flex min-h-[42px] items-center gap-1 rounded-[9px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
            >
              <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          )}
        </div>

        <label className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-medium text-[var(--bd-text-secondary)]">
          <ArrowUpDown
            className="h-3.5 w-3.5 shrink-0 text-[var(--bd-text-muted)]"
            aria-hidden="true"
          />
          <span className="sr-only">Sort people</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as FriendSortOption)}
            className="bg-transparent pr-1 text-xs font-semibold text-[var(--bd-text-primary)] focus:outline-none cursor-pointer"
          >
            <option
              value="soonest"
              className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
            >
              Soonest birthday
            </option>
            <option
              value="name_asc"
              className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
            >
              Name: A–Z
            </option>
            <option
              value="name_desc"
              className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
            >
              Name: Z–A
            </option>
            <option
              value="recent"
              className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
            >
              Recently added
            </option>
          </select>
        </label>
      </div>

      {/* Collapsible compact filter panel supporting combined filters */}
      {panelOpen && (
        <div className="animate-unveil paper-parchment space-y-4 rounded-[12px] p-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
              Birthday window
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PERIOD_LABELS.map((item) => {
                const active = period === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPeriodChange(item.id)}
                    className={`press-tactile min-h-[36px] rounded-[8px] border px-3 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                        : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {availableRelationships.length > 0 && (
            <div className="border-t border-[var(--bd-border-subtle)] pt-3">
              <p className="mb-2 text-[11px] font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
                Relationship
              </p>
              <div className="flex flex-wrap gap-1.5">
                {availableRelationships.map((rel) => {
                  const active = selectedRelationship === rel;
                  return (
                    <button
                      key={`rel-${rel}`}
                      type="button"
                      onClick={() => onRelationshipChange(active ? null : rel)}
                      className={`press-tactile min-h-[36px] rounded-[8px] border px-3 text-xs font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                          : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                      }`}
                    >
                      {rel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {availableTags.length > 0 && (
            <div className="border-t border-[var(--bd-border-subtle)] pt-3">
              <p className="mb-2 text-[11px] font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
                Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {availableTags.map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={`tag-${tag}`}
                      type="button"
                      onClick={() => onTagChange(active ? null : tag)}
                      className={`press-tactile min-h-[36px] rounded-[8px] border px-3 text-xs font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                          : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[var(--bd-border-subtle)] pt-3">
            <button
              type="button"
              onClick={onClearAllFilters}
              disabled={!hasActiveFilters}
              className="press-tactile min-h-[36px] rounded-[8px] px-2 text-xs font-medium text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)] disabled:opacity-45 cursor-pointer"
            >
              Clear filters
            </button>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="press-tactile min-h-[38px] rounded-[8px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
