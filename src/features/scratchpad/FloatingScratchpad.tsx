import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Gift,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import type { FriendRecord, ScratchpadNote } from '@/src/types';
import { getActiveFriends } from '@/src/utils/achievements';
import {
  getVisibleScratchpadNotes,
  type SaveGiftInput,
} from '@/src/utils/gifts';
import {
  clearScratchpadDraft,
  loadScratchpadDraft,
  saveScratchpadDraft,
} from '@/src/utils/scratchpadDraft';

type PopupPhase = 'closed' | 'open' | 'closing';

interface FloatingScratchpadProps {
  notes: ScratchpadNote[];
  friends: FriendRecord[];
  onAddNote: (content: string) => void;
  onUpdateNote: (noteId: string, content: string) => void;
  onDeleteNote: (noteId: string) => void;
  onSaveGiftIdea: (input: SaveGiftInput) => void;
  onOpenFullCollection: () => void;
}

/**
 * Tactile bottom-right floating scrapbook notebook with a signature 3D book-opening
 * and closing animation. Directly connected to the shared Global Scratchpad Collection
 * (`database.scratchpadNotes`) with automatic draft safety and quick gift-idea capture.
 */
export function FloatingScratchpad({
  notes,
  friends,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onSaveGiftIdea,
  onOpenFullCollection,
}: FloatingScratchpadProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<PopupPhase>('closed');
  const [draft, setDraft] = useState<string>(() => loadScratchpadDraft().content);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(
    () => loadScratchpadDraft().editingNoteId
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  // Quick Save as Gift Idea panel
  const [giftFormOpen, setGiftFormOpen] = useState(false);
  const [giftTitle, setGiftTitle] = useState('');
  const [giftRecipientId, setGiftRecipientId] = useState('');
  const [giftNotes, setGiftNotes] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const phaseTimerRef = useRef<number | null>(null);

  const visibleNotes = useMemo(() => getVisibleScratchpadNotes(notes), [notes]);
  const recentNotes = useMemo(() => visibleNotes.slice(0, 4), [visibleNotes]);
  const activeFriends = useMemo(() => getActiveFriends(friends), [friends]);

  // Keep draft automatically persisted so unsaved thoughts are never lost on close or refresh
  useEffect(() => {
    saveScratchpadDraft({ content: draft, editingNoteId });
  }, [draft, editingNoteId]);

  // If the currently edited note is deleted elsewhere (e.g. Global Collection drawer), clear stale link safely
  useEffect(() => {
    if (!editingNoteId) return;
    const stillExists = notes.some((n) => n.id === editingNoteId);
    if (!stillExists) {
      setEditingNoteId(null);
    }
  }, [notes, editingNoteId]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (phaseTimerRef.current !== null) {
        window.clearTimeout(phaseTimerRef.current);
      }
    };
  }, []);

  // Auto-clear lightweight inline feedback
  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(t);
  }, [feedback]);

  const schedulePhase = (nextPhase: PopupPhase, delayMs: number) => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
    }
    phaseTimerRef.current = window.setTimeout(() => {
      phaseTimerRef.current = null;
      setPhase(nextPhase);
    }, delayMs);
  };

  const handleOpen = () => {
    if (phase !== 'closed') return;
    setPhase('open');
  };

  const handleClose = () => {
    if (phase === 'closed' || phase === 'closing') return;
    setGiftFormOpen(false);
    if (prefersReducedMotion || document.documentElement.dataset.reduceMotion === 'true') {
      setPhase('closed');
      return;
    }
    setPhase('closing');
    schedulePhase('closed', 165);
  };

  const handleViewFullCollection = () => {
    setGiftFormOpen(false);
    setPhase('closed');
    onOpenFullCollection();
  };

  // Focus textarea smoothly once open & support Escape to close
  useEffect(() => {
    if (phase !== 'open') return;

    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (focusTimer !== null) window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleSaveNote = (event?: React.FormEvent) => {
    event?.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;

    if (editingNoteId && notes.some((n) => n.id === editingNoteId)) {
      onUpdateNote(editingNoteId, cleaned);
      setFeedback('Note updated.');
    } else {
      onAddNote(cleaned);
      setFeedback('Saved to Global Scratchpad.');
    }

    setDraft('');
    setEditingNoteId(null);
    setGiftFormOpen(false);
    clearScratchpadDraft();
  };

  const handleStartNewNote = () => {
    setEditingNoteId(null);
    setDraft('');
    setGiftFormOpen(false);
    clearScratchpadDraft();
    textareaRef.current?.focus();
  };

  const handleOpenRecentNote = (note: ScratchpadNote) => {
    setEditingNoteId(note.id);
    setDraft(note.content);
    setGiftFormOpen(false);
    setFeedback(null);
    textareaRef.current?.focus();
  };

  const handleDeleteNote = (noteId: string) => {
    onDeleteNote(noteId);
    if (editingNoteId === noteId) {
      setEditingNoteId(null);
      setDraft('');
      clearScratchpadDraft();
    }
    setFeedback('Note deleted.');
  };

  const openGiftIdeaForm = () => {
    const cleaned = draft.trim();
    setGiftTitle(cleaned.slice(0, 80));
    setGiftNotes(cleaned);
    setGiftRecipientId('');
    setGiftFormOpen(true);
  };

  const handleConfirmGiftIdea = (event: React.FormEvent) => {
    event.preventDefault();
    const title = giftTitle.trim();
    if (!title) return;

    onSaveGiftIdea({
      title,
      note: giftNotes.trim() || undefined,
      recipientId: giftRecipientId || null,
      sourceNoteId: editingNoteId ?? undefined,
    });

    const recipientName = giftRecipientId
      ? activeFriends.find((f) => f.id === giftRecipientId)?.name
      : null;

    setGiftFormOpen(false);
    setGiftTitle('');
    setGiftNotes('');
    setGiftRecipientId('');
    setFeedback(
      recipientName
        ? `Gift idea saved for ${recipientName}.`
        : 'Gift idea saved under Unassigned Ideas.'
    );
  };

  const hasUnsavedDraft = draft.trim().length > 0;
  const showIndicatorDot = hasUnsavedDraft || visibleNotes.length > 0;
  const isOverlayMounted = phase === 'open' || phase === 'closing';
  const showPeekingBook = phase === 'closed' || phase === 'closing';

  const inputClass =
    'min-h-[38px] w-full rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none';

  return (
    <>
      {isOverlayMounted && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-end p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Scratchpad"
        >
          {/* Subtle click-outside backdrop */}
          <div
            className={`fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[1px] transition-opacity duration-150 ${
              phase === 'closing' ? 'opacity-0' : 'animate-backdrop-in opacity-100'
            }`}
            onClick={handleClose}
            aria-hidden="true"
          />

          {/* Open Physical Notebook Panel */}
          <div
            className={`relative z-10 flex max-h-[min(84dvh,580px)] w-[min(calc(100vw-1.5rem),404px)] flex-col ${
              phase === 'closing'
                ? 'animate-scratchpad-popup-out pointer-events-none'
                : 'animate-scratchpad-popup-in'
            }`}
          >
            {/* Layered lower stack pages giving physical notebook thickness */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 -right-1 left-2 top-2 rounded-r-[12px] rounded-l-[4px] border border-[var(--bd-border)] bg-[var(--bd-surface-secondary)] shadow-[var(--bd-shadow-md)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-0.5 -right-0.5 left-1 top-1 rounded-r-[12px] rounded-l-[4px] border border-[var(--bd-border)] bg-[var(--bd-surface-parchment)]"
            />

            {/* Active open notebook pages */}
            <div className="paper-scrap relative flex max-h-[min(84dvh,580px)] flex-col overflow-hidden rounded-r-[12px] rounded-l-[4px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-modal)] shadow-[var(--bd-shadow-lg)]">
              {/* Decorative stitched spine binding on left edge */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[8px] border-r border-[var(--bd-border)] bg-[var(--bd-surface-primary)]"
              />

              {/* Header */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--bd-border)] bg-[var(--bd-surface-parchment)]/90 py-3 pl-5 pr-3">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-medium leading-tight text-[var(--bd-text-primary)]">
                    Quick Scratchpad
                  </h2>
                  <p className="font-hand text-base leading-none text-[var(--bd-text-muted)]">
                    {editingNoteId ? 'editing saved note' : 'loose ideas & gift thoughts'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {editingNoteId && (
                    <button
                      type="button"
                      onClick={handleStartNewNote}
                      title="New blank note"
                      aria-label="Start new blank note"
                      className="press-tactile flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close scratchpad"
                    className="press-tactile flex h-11 w-11 items-center justify-center rounded-[8px] text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Scrollable notebook body (usable even when mobile keyboard is open) */}
              <div className="flex-1 overflow-y-auto pl-5 pr-4 py-3.5 space-y-3.5">
                <form onSubmit={handleSaveNote} className="space-y-3">
                  <label htmlFor="budday-scratchpad-input" className="sr-only">
                    Quick scratchpad note
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="budday-scratchpad-input"
                    rows={4}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Jot down a thought or gift idea…"
                    className="w-full resize-none rounded-[6px] bg-transparent text-[15px] leading-[28px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:outline-none sm:text-sm sm:leading-[28px]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={openGiftIdeaForm}
                      disabled={!hasUnsavedDraft && !editingNoteId}
                      className="press-tactile inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-parchment)] px-3 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-selected)] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Save as gift idea</span>
                    </button>

                    <button
                      type="submit"
                      disabled={!hasUnsavedDraft}
                      className="press-tactile inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{editingNoteId ? 'Update note' : 'Save note'}</span>
                    </button>
                  </div>
                </form>

                {/* Inline Feedback */}
                {feedback && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="animate-unveil rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--bd-text-primary)]"
                  >
                    {feedback}
                  </p>
                )}

                {/* Inline Quick Save-as-Gift-Idea Form (preserves original note) */}
                {giftFormOpen && (
                  <form
                    onSubmit={handleConfirmGiftIdea}
                    className="animate-unveil space-y-2.5 rounded-[10px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-parchment)] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--bd-text-primary)]">
                        Save as gift idea
                      </p>
                      <button
                        type="button"
                        onClick={() => setGiftFormOpen(false)}
                        className="text-[11px] font-medium text-[var(--bd-text-muted)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                    <p className="text-[11px] text-[var(--bd-text-muted)]">
                      Your note stays safely here while saving this idea to Gift Finder.
                    </p>
                    <input
                      type="text"
                      required
                      value={giftTitle}
                      onChange={(e) => setGiftTitle(e.target.value)}
                      placeholder="Gift name or description"
                      aria-label="Gift title"
                      className={inputClass}
                    />
                    <select
                      value={giftRecipientId}
                      onChange={(e) => setGiftRecipientId(e.target.value)}
                      aria-label="Recipient (optional)"
                      className={inputClass}
                    >
                      <option value="">Leave unassigned for now</option>
                      {activeFriends.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      value={giftNotes}
                      onChange={(e) => setGiftNotes(e.target.value)}
                      placeholder="Notes (optional)"
                      aria-label="Gift notes"
                      className="w-full resize-none rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 py-2 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!giftTitle.trim()}
                        className="press-tactile inline-flex min-h-[36px] items-center rounded-[8px] bg-[var(--bd-btn-bg)] px-3.5 text-xs font-semibold text-[var(--bd-btn-text)] disabled:opacity-50 cursor-pointer"
                      >
                        Save to Gift Finder
                      </button>
                    </div>
                  </form>
                )}

                {/* Compact Recent Notes (shared Global Scratchpad Collection) */}
                {recentNotes.length > 0 && (
                  <div className="border-t border-[var(--bd-border-subtle)] pt-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
                        Recent notes
                      </span>
                      <button
                        type="button"
                        onClick={handleViewFullCollection}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--bd-accent-strong)] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        <span>View all in My Collection</span>
                      </button>
                    </div>

                    <ul className="space-y-1.5">
                      {recentNotes.map((note) => {
                        const isSelected = editingNoteId === note.id;
                        return (
                          <li
                            key={note.id}
                            className={`flex items-center justify-between gap-2 rounded-[8px] border px-2.5 py-1.5 ${
                              isSelected
                                ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)]/70'
                                : 'border-[var(--bd-border-subtle)] bg-[var(--bd-surface-elevated)]/75'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenRecentNote(note)}
                              className="min-w-0 flex-1 text-left text-xs leading-snug text-[var(--bd-text-primary)] truncate cursor-pointer"
                              title={note.content}
                            >
                              {note.content}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(note.id)}
                              aria-label="Delete note"
                              className="press-tactile flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--bd-border-subtle)] bg-[var(--bd-surface-parchment)]/75 py-2 pl-5 pr-4 text-[11px] text-[var(--bd-text-muted)]">
                <span>
                  {hasUnsavedDraft ? 'Draft saved automatically' : 'Synced with My Collection'}
                </span>
                {recentNotes.length === 0 && (
                  <button
                    type="button"
                    onClick={handleViewFullCollection}
                    className="font-semibold text-[var(--bd-accent-strong)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    My Collection
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating closed peeking notebook (bottom-right, safe-area aware) */}
      {showPeekingBook && (
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Open Quick Scratchpad"
          className="press-tactile group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 flex h-[62px] w-[58px] items-center justify-center focus-visible:rounded-[12px] cursor-pointer sm:bottom-6 sm:right-6"
        >
          {/* Layered bottom page edge */}
          <span
            aria-hidden="true"
            className="absolute inset-x-1 bottom-0.5 top-2 translate-x-[2px] rotate-[3deg] rounded-[4px] border border-[var(--bd-border)] bg-[var(--bd-surface-secondary)] shadow-[var(--bd-shadow-sm)]"
          />

          {/* Subtle fountain pen / stylus peeking diagonally behind top-right */}
          <svg
            viewBox="0 0 24 44"
            fill="none"
            className="pointer-events-none absolute -top-2.5 right-0 h-9 w-5 rotate-[24deg] transition-transform duration-150 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <rect
              x="8"
              y="2"
              width="7"
              height="30"
              rx="2.5"
              fill="var(--bd-btn-bg)"
            />
            <rect
              x="10.5"
              y="5"
              width="1.5"
              height="12"
              rx="0.75"
              fill="var(--bd-accent)"
            />
            <path d="M8.5 32 L11.5 41 L14.5 32 Z" fill="var(--bd-accent-strong)" />
          </svg>

          {/* Inner ruled page block */}
          <span
            aria-hidden="true"
            className="paper-scrap absolute flex h-[54px] w-[48px] flex-col justify-evenly overflow-hidden rounded-r-[7px] rounded-l-[3px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-2.5 py-2 shadow-[var(--bd-shadow-sm)]"
          >
            <span className="block h-[1px] w-full bg-[var(--bd-border)]" />
            <span className="block h-[1px] w-full bg-[var(--bd-border)]" />
            <span className="block h-[1px] w-3/4 bg-[var(--bd-border)]" />
          </span>

          {/* Front notebook cover (appearance preserved unchanged) */}
          <span className="paper-parchment relative flex h-[54px] w-[48px] flex-col justify-between overflow-hidden rounded-r-[7px] rounded-l-[3px] border border-[var(--bd-border-strong)] p-2 shadow-[var(--bd-shadow-md)] transition-transform duration-150 group-hover:-translate-y-0.5">
            {/* Spine binding strip */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[6px] border-r border-[var(--bd-border)] bg-[var(--bd-surface-primary)]"
            />
            {/* Restrained ruled cover lines */}
            <span className="ml-1.5 mt-1.5 block h-[1.5px] w-5 rounded-full bg-[var(--bd-text-primary)] opacity-45" />
            <span className="ml-1.5 block h-[1.5px] w-6 rounded-full bg-[var(--bd-text-muted)] opacity-35" />
            <span className="ml-1.5 mb-1 block h-[1.5px] w-4 rounded-full bg-[var(--bd-text-muted)] opacity-35" />
            {/* Tiny indicator corner mark when user has unsaved draft or saved notes */}
            {showIndicatorDot && (
              <span
                aria-hidden="true"
                className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-[var(--bd-accent-strong)]"
              />
            )}
          </span>
        </button>
      )}
    </>
  );
}
