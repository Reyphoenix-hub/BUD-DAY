import { Search, X } from 'lucide-react';

interface FriendSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function FriendSearchBar({ value, onChange }: FriendSearchBarProps) {
  return (
    <div className="relative flex-1 min-w-0">
      <label htmlFor="budday-friend-search" className="sr-only">
        Search people by name, tags, relationship, details, or notes
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--bd-text-muted)]"
        aria-hidden="true"
      />
      <input
        id="budday-friend-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search names, tags, or notes"
        autoComplete="off"
        className="min-h-[46px] w-full rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] pl-10 pr-10 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] transition-colors focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="press-tactile absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[8px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
