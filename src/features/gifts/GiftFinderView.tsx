import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ExternalLink,
  Search,
} from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import { WashiTape } from '@/src/components/ScrapbookDecor';
import type {
  FriendRecord,
  GiftIdea,
  ScratchpadNote,
  ShoppingPlatformId,
} from '@/src/types';
import { getActiveFriends } from '@/src/utils/achievements';
import {
  buildGiftCollectionSnapshot,
  getRecentGiftEntries,
  type SaveGiftInput,
  type UpdateGiftPatch,
} from '@/src/utils/gifts';
import {
  PLATFORM_MAP,
  SHOPPING_PLATFORMS,
  getPlatformDestination,
  sanitizeExternalUrl,
} from '@/src/utils/shoppingPlatforms';
import { GiftCollectionDrawer } from './GiftCollectionDrawer';
import { PlatformLogo } from './PlatformLogo';

interface GiftFinderViewProps {
  friends: FriendRecord[];
  unassignedGiftIdeas: GiftIdea[];
  scratchpadNotes: ScratchpadNote[];
  preferredPlatforms: ShoppingPlatformId[];
  initialCollectionOpen?: boolean;
  onCollectionOpened?: () => void;
  onSaveGiftIdea: (input: SaveGiftInput) => void;
  onUpdateAnyGiftIdea: (ideaId: string, patch: UpdateGiftPatch) => void;
  onDeleteAnyGiftIdea: (ideaId: string) => void;
  onAddGlobalNote: (content: string) => void;
  onUpdateGlobalNote: (noteId: string, content: string) => void;
  onDeleteGlobalNote: (noteId: string) => void;
  onBack: () => void;
}

export function GiftFinderView({
  friends,
  unassignedGiftIdeas,
  scratchpadNotes,
  preferredPlatforms,
  initialCollectionOpen = false,
  onCollectionOpened,
  onSaveGiftIdea,
  onUpdateAnyGiftIdea,
  onDeleteAnyGiftIdea,
  onAddGlobalNote,
  onUpdateGlobalNote,
  onDeleteGlobalNote,
  onBack,
}: GiftFinderViewProps) {
  const initialPlatform: ShoppingPlatformId =
    preferredPlatforms.find((id) => Boolean(PLATFORM_MAP[id])) ?? 'amazon';

  const [selectedPlatform, setSelectedPlatform] =
    useState<ShoppingPlatformId>(initialPlatform);
  const [query, setQuery] = useState('');
  const [navNotice, setNavNotice] = useState<{
    url: string;
    platformName: string;
    blocked: boolean;
    usedDirectSearch: boolean;
  } | null>(null);

  // Save Gift Idea inline form
  const [saveOpen, setSaveOpen] = useState(false);
  const [giftTitle, setGiftTitle] = useState('');
  const [giftRecipientId, setGiftRecipientId] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [giftLink, setGiftLink] = useState('');
  const [giftPlatform, setGiftPlatform] =
    useState<ShoppingPlatformId>(initialPlatform);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Part 2: Side Drawer
  const [collectionOpen, setCollectionOpen] = useState(initialCollectionOpen);

  useEffect(() => {
    if (initialCollectionOpen) {
      setCollectionOpen(true);
      onCollectionOpened?.();
    }
  }, [initialCollectionOpen, onCollectionOpened]);

  const activeFriends = useMemo(() => getActiveFriends(friends), [friends]);

  const collectionSnapshot = useMemo(
    () => buildGiftCollectionSnapshot(friends, unassignedGiftIdeas),
    [friends, unassignedGiftIdeas]
  );

  const recentEntries = useMemo(
    () => getRecentGiftEntries(friends, unassignedGiftIdeas, 4),
    [friends, unassignedGiftIdeas]
  );

  const activePlatformConfig = PLATFORM_MAP[selectedPlatform];
  const trimmedQuery = query.trim();

  const handleOpenPlatform = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmedQuery) {
      setNavNotice(null);
      return;
    }

    const { url, usedDirectSearch, platform } = getPlatformDestination(
      selectedPlatform,
      trimmedQuery
    );

    let opened: Window | null = null;
    try {
      opened = window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      opened = null;
    }

    setNavNotice({
      url,
      platformName: platform.name,
      blocked: !opened,
      usedDirectSearch,
    });
  };

  const openSaveForm = () => {
    setSaveOpen(true);
    setSaveFeedback(null);
    setGiftPlatform(selectedPlatform);
    if (!giftTitle.trim() && trimmedQuery) {
      setGiftTitle(trimmedQuery);
      const dest = getPlatformDestination(selectedPlatform, trimmedQuery);
      if (dest.usedDirectSearch && !giftLink.trim()) {
        setGiftLink(dest.url);
      }
    }
  };

  const handleSaveGift = (event: React.FormEvent) => {
    event.preventDefault();
    if (!giftTitle.trim()) return;

    const cleanLink = sanitizeExternalUrl(giftLink);

    onSaveGiftIdea({
      title: giftTitle,
      note: giftNote,
      link: cleanLink ?? undefined,
      platform: giftPlatform,
      recipientId: giftRecipientId || null,
    });

    const recipientName = giftRecipientId
      ? activeFriends.find((f) => f.id === giftRecipientId)?.name
      : null;

    setSaveFeedback(
      recipientName
        ? `Saved for ${recipientName}.`
        : 'Saved under Unassigned Ideas.'
    );
    setGiftTitle('');
    setGiftNote('');
    setGiftLink('');
    setGiftRecipientId('');
    setSaveOpen(false);
  };

  const inputClass =
    'min-h-[44px] w-full rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3.5 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm';

  return (
    <section className="animate-unveil mx-auto w-full max-w-4xl px-4 pb-28 pt-3 sm:px-6">
      {/* Top Action Bar: Back + My Collection drawer toggle */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>

        <button
          type="button"
          onClick={() => setCollectionOpen(true)}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold tracking-[0.04em] uppercase text-[var(--bd-text-primary)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-surface-selected)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>My Collection</span>
          {collectionSnapshot.totalGiftCount > 0 && (
            <span className="inline-flex min-w-[20px] h-[20px] items-center justify-center rounded-full bg-[var(--bd-btn-bg)] px-1.5 text-[10px] font-semibold text-[var(--bd-btn-text)] tabular-nums">
              {collectionSnapshot.totalGiftCount}
            </span>
          )}
        </button>
      </div>

      {/* Heading */}
      <header className="mb-6 max-w-2xl">
        <p className="font-hand text-2xl leading-none text-[var(--bd-accent-strong)]">
          personal gift desk
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-medium tracking-[0.04em] uppercase text-[var(--bd-text-primary)] sm:text-4xl">
          Gift Finder
        </h1>
        <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)] sm:text-[15px]">
          Find something thoughtful for someone special.
        </p>
      </header>

      {/* Primary Search Workspace */}
      <PaperSurface
        variant="parchment"
        silhouette="primary"
        className="relative p-5 sm:p-7"
      >
        <WashiTape className="absolute -top-2 left-8 -rotate-[1.4deg]" />

        {/* Platform Selector (exact 6 platforms) */}
        <div>
          <p className="mb-2.5 text-xs font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
            Choose a shopping platform
          </p>
          <div
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
            role="radiogroup"
            aria-label="Shopping platforms"
          >
            {SHOPPING_PLATFORMS.map((platform) => {
              const isSelected = selectedPlatform === platform.id;
              return (
                <button
                  key={platform.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setSelectedPlatform(platform.id);
                    setNavNotice(null);
                  }}
                  className={`press-tactile flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-[11px] border px-2 py-2.5 text-center cursor-pointer ${
                    isSelected
                      ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] shadow-[var(--bd-shadow-sm)]'
                      : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)]/85 hover:border-[var(--bd-border-strong)] hover:bg-[var(--bd-surface-elevated)]'
                  }`}
                >
                  <PlatformLogo id={platform.id} className="h-7 w-7 shrink-0" />
                  <span className="text-xs font-semibold text-[var(--bd-text-primary)] whitespace-nowrap">
                    {platform.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input + Direct Redirect Button */}
        <form onSubmit={handleOpenPlatform} className="mt-6 space-y-3">
          <label htmlFor="bd-gift-search" className="sr-only">
            Gift idea or product search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[var(--bd-text-muted)]"
              aria-hidden="true"
            />
            <input
              id="bd-gift-search"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (navNotice) setNavNotice(null);
              }}
              placeholder="What's the gift you're looking for?"
              className="min-h-[52px] w-full rounded-[12px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-input)] pl-11 pr-4 text-base text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={!trimmedQuery}
              className="press-tactile inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[11px] bg-[var(--bd-btn-bg)] px-5 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <span>Search on {activePlatformConfig.name}</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={openSaveForm}
              className="press-tactile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[11px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-5 text-sm font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
            >
              <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Save gift idea</span>
            </button>
          </div>

          <p className="text-xs text-[var(--bd-text-muted)]">
            {activePlatformConfig.buildSearchUrl
              ? `Opens ${activePlatformConfig.name} search results in a new tab.`
              : `Opens ${activePlatformConfig.name} directly in a new tab so you can browse right away.`}{' '}
            BUD-DAY does not pull live prices or inventory.
          </p>
        </form>

        {/* Navigation Feedback & Popup-Block Fallback */}
        {navNotice && (
          <div
            role="status"
            aria-live="polite"
            className="animate-unveil mt-4 rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 py-3 text-sm text-[var(--bd-text-primary)]"
          >
            {navNotice.blocked ? (
              <p>
                Your browser blocked the new tab.{' '}
                <a
                  href={navNotice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--bd-accent-strong)] underline"
                >
                  Open {navNotice.platformName} here
                </a>
                .
              </p>
            ) : (
              <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--bd-text-secondary)]">
                <span>
                  {navNotice.usedDirectSearch
                    ? `Opened ${navNotice.platformName} search in a new tab.`
                    : `Opened ${navNotice.platformName} homepage in a new tab.`}
                </span>
                <a
                  href={navNotice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--bd-accent-strong)] hover:underline whitespace-nowrap"
                >
                  Open again
                </a>
              </p>
            )}
          </div>
        )}
      </PaperSurface>

      {/* Inline Save Feedback */}
      {saveFeedback && !saveOpen && (
        <div
          role="status"
          aria-live="polite"
          className="animate-unveil mt-4 flex items-center justify-between gap-3 rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-4 py-3 text-sm text-[var(--bd-text-primary)]"
        >
          <span>{saveFeedback}</span>
          <button
            type="button"
            onClick={() => setCollectionOpen(true)}
            className="text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline whitespace-nowrap cursor-pointer"
          >
            View My Collection
          </button>
        </div>
      )}

      {/* Clean Save Gift Idea Composer */}
      {saveOpen && (
        <PaperSurface
          variant="dotgrid"
          className="animate-unveil mt-5 p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
              Save a gift idea
            </h2>
            <button
              type="button"
              onClick={() => setSaveOpen(false)}
              className="text-xs font-medium text-[var(--bd-text-muted)] hover:text-[var(--bd-text-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveGift} className="space-y-4">
            <div>
              <label
                htmlFor="bd-save-gift-title"
                className="mb-1.5 block text-xs font-semibold text-[var(--bd-text-secondary)]"
              >
                Gift name or idea *
              </label>
              <input
                id="bd-save-gift-title"
                type="text"
                required
                value={giftTitle}
                onChange={(e) => setGiftTitle(e.target.value)}
                placeholder="e.g., Astronomy book, linen journal"
                autoFocus
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bd-save-gift-recipient"
                  className="mb-1.5 block text-xs font-semibold text-[var(--bd-text-secondary)]"
                >
                  Intended recipient (optional)
                </label>
                {activeFriends.length > 0 ? (
                  <select
                    id="bd-save-gift-recipient"
                    value={giftRecipientId}
                    onChange={(e) => setGiftRecipientId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Leave unassigned for now</option>
                    {activeFriends.map((friend) => (
                      <option key={friend.id} value={friend.id}>
                        {friend.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="rounded-[10px] border border-dashed border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)]/60 px-3 py-2.5 text-xs text-[var(--bd-text-muted)]">
                    No friends added yet—this will save under Unassigned Ideas
                    so you can assign it later.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bd-save-gift-platform"
                  className="mb-1.5 block text-xs font-semibold text-[var(--bd-text-secondary)]"
                >
                  Platform (optional)
                </label>
                <select
                  id="bd-save-gift-platform"
                  value={giftPlatform}
                  onChange={(e) =>
                    setGiftPlatform(e.target.value as ShoppingPlatformId)
                  }
                  className={inputClass}
                >
                  {SHOPPING_PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="bd-save-gift-note"
                className="mb-1.5 block text-xs font-semibold text-[var(--bd-text-secondary)]"
              >
                Personal notes (optional)
              </label>
              <textarea
                id="bd-save-gift-note"
                rows={2}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Why this feels right for them…"
                className="w-full resize-none rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3.5 py-2.5 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="bd-save-gift-link"
                className="mb-1.5 block text-xs font-semibold text-[var(--bd-text-secondary)]"
              >
                Product or search link (optional)
              </label>
              <input
                id="bd-save-gift-link"
                type="url"
                value={giftLink}
                onChange={(e) => setGiftLink(e.target.value)}
                placeholder="https://…"
                className={inputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                className="press-tactile inline-flex min-h-[42px] items-center rounded-[9px] px-4 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!giftTitle.trim()}
                className="press-tactile inline-flex min-h-[42px] items-center rounded-[9px] bg-[var(--bd-btn-bg)] px-5 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-50 cursor-pointer"
              >
                Save to collection
              </button>
            </div>
          </form>
        </PaperSurface>
      )}

      {/* Small Recently Saved Area */}
      {recentEntries.length > 0 && (
        <div className="mt-8">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
              Recently saved
            </h2>
            <button
              type="button"
              onClick={() => setCollectionOpen(true)}
              className="text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Open My Collection ({collectionSnapshot.totalGiftCount})
            </button>
          </div>

          <ul className="divide-y divide-[var(--bd-border-subtle)] rounded-[12px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)]/80 px-4">
            {recentEntries.map(({ idea, recipientName }) => (
              <li
                key={idea.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--bd-text-primary)]">
                    {idea.title}
                  </p>
                  <p className="truncate text-xs text-[var(--bd-text-muted)]">
                    {recipientName ?? 'Unassigned idea'}
                    {idea.note ? ` · ${idea.note}` : ''}
                  </p>
                </div>
                {sanitizeExternalUrl(idea.link) && (
                  <a
                    href={sanitizeExternalUrl(idea.link)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open link for ${idea.title}`}
                    className="press-tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[var(--bd-accent-strong)] hover:bg-[var(--bd-surface-secondary)]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Part 2: My Collection Side Drawer */}
      <GiftCollectionDrawer
        isOpen={collectionOpen}
        friends={friends}
        unassignedGiftIdeas={unassignedGiftIdeas}
        scratchpadNotes={scratchpadNotes}
        onClose={() => setCollectionOpen(false)}
        onUpdateGiftIdea={onUpdateAnyGiftIdea}
        onDeleteGiftIdea={onDeleteAnyGiftIdea}
        onSaveGiftIdea={onSaveGiftIdea}
        onAddGlobalNote={onAddGlobalNote}
        onUpdateGlobalNote={onUpdateGlobalNote}
        onDeleteGlobalNote={onDeleteGlobalNote}
      />
    </section>
  );
}
