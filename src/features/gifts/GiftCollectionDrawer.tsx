import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Gift,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  FriendRecord,
  GiftIdea,
  ScratchpadNote,
  ShoppingPlatformId,
} from '@/src/types';
import { getActiveFriends } from '@/src/utils/achievements';
import {
  buildGiftCollectionSnapshot,
  getVisibleScratchpadNotes,
  type SaveGiftInput,
  type UpdateGiftPatch,
} from '@/src/utils/gifts';
import {
  SHOPPING_PLATFORMS,
  sanitizeExternalUrl,
} from '@/src/utils/shoppingPlatforms';

interface GiftCollectionDrawerProps {
  isOpen: boolean;
  friends: FriendRecord[];
  unassignedGiftIdeas: GiftIdea[];
  scratchpadNotes: ScratchpadNote[];
  onClose: () => void;
  onUpdateGiftIdea: (ideaId: string, patch: UpdateGiftPatch) => void;
  onDeleteGiftIdea: (ideaId: string) => void;
  onSaveGiftIdea: (input: SaveGiftInput) => void;
  onAddGlobalNote: (content: string) => void;
  onUpdateGlobalNote: (noteId: string, content: string) => void;
  onDeleteGlobalNote: (noteId: string) => void;
}

/**
 * Right-side personal scrapbook drawer ("MY COLLECTION") containing:
 * 1. GIFTS FOR PEOPLE (minimal: strictly Name, Gift, Notes + UNASSIGNED IDEAS)
 * 2. GLOBAL SCRATCHPAD (general notes with edit, delete, and Turn Into Gift Idea)
 */
export function GiftCollectionDrawer({
  isOpen,
  friends,
  unassignedGiftIdeas,
  scratchpadNotes,
  onClose,
  onUpdateGiftIdea,
  onDeleteGiftIdea,
  onSaveGiftIdea,
  onAddGlobalNote,
  onUpdateGlobalNote,
  onDeleteGlobalNote,
}: GiftCollectionDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  // Editing an existing gift idea
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [editGiftTitle, setEditGiftTitle] = useState('');
  const [editGiftNote, setEditGiftNote] = useState('');
  const [editGiftLink, setEditGiftLink] = useState('');
  const [editGiftRecipient, setEditGiftRecipient] = useState('');
  const [editGiftPlatform, setEditGiftPlatform] = useState<string>('');

  // Global scratchpad add/edit
  const [newNoteText, setNewNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteText, setEditNoteText] = useState('');

  // Converting a global scratchpad note into a gift idea (preserving original note)
  const [convertingNoteId, setConvertingNoteId] = useState<string | null>(null);
  const [convertTitle, setConvertTitle] = useState('');
  const [convertRecipient, setConvertRecipient] = useState('');
  const [convertPlatform, setConvertPlatform] = useState<string>('');
  const [convertLink, setConvertLink] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const activeFriends = useMemo(() => getActiveFriends(friends), [friends]);
  const snapshot = useMemo(
    () => buildGiftCollectionSnapshot(friends, unassignedGiftIdeas),
    [friends, unassignedGiftIdeas]
  );
  const notes = useMemo(
    () => getVisibleScratchpadNotes(scratchpadNotes),
    [scratchpadNotes]
  );

  if (!isOpen) return null;

  const startEditGift = (idea: GiftIdea, recipientId: string | null) => {
    setEditingGiftId(idea.id);
    setEditGiftTitle(idea.title);
    setEditGiftNote(idea.note ?? '');
    setEditGiftLink(idea.link ?? '');
    setEditGiftRecipient(recipientId ?? '');
    setEditGiftPlatform(idea.platform ?? '');
  };

  const handleSaveGiftEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingGiftId || !editGiftTitle.trim()) return;
    onUpdateGiftIdea(editingGiftId, {
      title: editGiftTitle,
      note: editGiftNote,
      link: editGiftLink,
      platform: (editGiftPlatform || undefined) as ShoppingPlatformId | undefined,
      nextRecipientId: editGiftRecipient || null,
    });
    setEditingGiftId(null);
  };

  const handleAddNote = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newNoteText.trim()) return;
    onAddGlobalNote(newNoteText);
    setNewNoteText('');
  };

  const handleSaveNoteEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingNoteId || !editNoteText.trim()) return;
    onUpdateGlobalNote(editingNoteId, editNoteText);
    setEditingNoteId(null);
    setEditNoteText('');
  };

  const startConvertNote = (note: ScratchpadNote) => {
    setConvertingNoteId(note.id);
    setConvertTitle(note.content.slice(0, 80));
    setConvertRecipient('');
    setConvertPlatform('');
    setConvertLink('');
  };

  const handleConfirmConvert = (
    event: React.FormEvent,
    originalNote: ScratchpadNote
  ) => {
    event.preventDefault();
    if (!convertTitle.trim()) return;
    onSaveGiftIdea({
      title: convertTitle,
      note: originalNote.content,
      recipientId: convertRecipient || null,
      platform: (convertPlatform || undefined) as ShoppingPlatformId | undefined,
      link: convertLink || undefined,
      sourceNoteId: originalNote.id,
    });
    setConvertingNoteId(null);
  };

  const inputClass =
    'min-h-[40px] w-full rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none';

  const renderGiftRow = (idea: GiftIdea, recipientId: string | null) => {
    const isEditing = editingGiftId === idea.id;
    const safeLink = sanitizeExternalUrl(idea.link);

    if (isEditing) {
      return (
        <li
          key={idea.id}
          className="rounded-[10px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)] p-3"
        >
          <form onSubmit={handleSaveGiftEdit} className="space-y-2.5">
            <input
              type="text"
              value={editGiftTitle}
              onChange={(e) => setEditGiftTitle(e.target.value)}
              placeholder="Gift name"
              aria-label="Edit gift name"
              autoFocus
              className={inputClass}
            />
            <textarea
              rows={2}
              value={editGiftNote}
              onChange={(e) => setEditGiftNote(e.target.value)}
              placeholder="Notes (optional)"
              aria-label="Edit gift notes"
              className="w-full resize-none rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 py-2 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none"
            />
            <select
              value={editGiftRecipient}
              onChange={(e) => setEditGiftRecipient(e.target.value)}
              aria-label="Assign recipient"
              className={inputClass}
            >
              <option value="">Unassigned idea</option>
              {activeFriends.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <select
              value={editGiftPlatform}
              onChange={(e) => setEditGiftPlatform(e.target.value)}
              aria-label="Shopping platform"
              className={inputClass}
            >
              <option value="">No platform selected</option>
              {SHOPPING_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={editGiftLink}
              onChange={(e) => setEditGiftLink(e.target.value)}
              placeholder="Product or search link (optional)"
              aria-label="Edit gift link"
              className={inputClass}
            />
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingGiftId(null)}
                className="press-tactile inline-flex min-h-[36px] items-center rounded-[7px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!editGiftTitle.trim()}
                className="press-tactile inline-flex min-h-[36px] items-center gap-1 rounded-[7px] bg-[var(--bd-btn-bg)] px-3 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
            </div>
          </form>
        </li>
      );
    }

    // Deliberately minimal: Name (group heading), Gift, Notes + quiet action controls
    return (
      <li
        key={idea.id}
        className="group flex items-start justify-between gap-2.5 rounded-[9px] border border-[var(--bd-border-subtle)] bg-[var(--bd-surface-elevated)]/85 px-3 py-2.5"
      >
        <div className="min-w-0 flex-1 space-y-0.5 text-sm leading-snug">
          <p className="text-[var(--bd-text-primary)] break-words">
            <span className="font-semibold">Gift:</span> {idea.title}
          </p>
          {idea.note && (
            <p className="text-xs text-[var(--bd-text-secondary)] break-words">
              <span className="font-medium">Notes:</span> {idea.note}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {safeLink && (
            <a
              href={safeLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open link for ${idea.title}`}
              className="press-tactile flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--bd-accent-strong)] hover:bg-[var(--bd-surface-secondary)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={() => startEditGift(idea, recipientId)}
            aria-label={`Edit ${idea.title}`}
            className="press-tactile flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteGiftIdea(idea.id)}
            aria-label={`Delete ${idea.title}`}
            className="press-tactile flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="My Collection"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[1.5px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="animate-drawer-right-in relative z-10 flex h-full w-full flex-col border-l border-[var(--bd-border-strong)] bg-[var(--bd-surface-drawer)] shadow-[var(--bd-shadow-lg)] sm:w-[min(92vw,460px)]">
        {/* Drawer Header */}
        <div className="pt-safe flex items-center justify-between gap-3 border-b border-[var(--bd-border)] px-5 pb-3.5">
          <div>
            <p className="font-hand text-lg leading-none text-[var(--bd-accent-strong)]">
              gift & idea notebook
            </p>
            <h2 className="font-display text-xl font-medium tracking-[0.04em] uppercase text-[var(--bd-text-primary)]">
              My Collection
            </h2>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close My Collection drawer"
            className="press-tactile flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="pb-safe flex-1 space-y-8 overflow-y-auto px-5 py-6">
          {/* SECTION 1: GIFTS FOR PEOPLE */}
          <section aria-labelledby="bd-col-gifts-title">
            <h3
              id="bd-col-gifts-title"
              className="border-b border-[var(--bd-border)] pb-2 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--bd-text-primary)]"
            >
              Gifts for People
            </h3>

            {snapshot.totalGiftCount === 0 ? (
              <div className="mt-4 rounded-[11px] border border-dashed border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)]/60 p-5 text-center">
                <p className="text-sm leading-relaxed text-[var(--bd-text-secondary)]">
                  No gifts saved yet. Your thoughtful ideas will live here.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-3 text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline cursor-pointer"
                >
                  Back to Gift Finder
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                {snapshot.assignedGroups.map(({ friend, gifts }) => (
                  <div key={friend.id}>
                    <h4 className="font-display mb-2 text-base font-medium uppercase tracking-[0.03em] text-[var(--bd-text-primary)]">
                      {friend.name}
                    </h4>
                    <ul className="space-y-2">
                      {gifts.map((idea) => renderGiftRow(idea, friend.id))}
                    </ul>
                  </div>
                ))}

                {snapshot.unassignedGifts.length > 0 && (
                  <div className="border-t border-dashed border-[var(--bd-border-strong)] pt-4">
                    <h4 className="mb-2 text-xs font-semibold tracking-[0.1em] uppercase text-[var(--bd-text-muted)]">
                      Unassigned Ideas
                    </h4>
                    <ul className="space-y-2">
                      {snapshot.unassignedGifts.map((idea) =>
                        renderGiftRow(idea, null)
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION 2: GLOBAL SCRATCHPAD */}
          <section
            aria-labelledby="bd-col-notes-title"
            className="paper-scrap rounded-[12px] p-4 sm:p-5"
          >
            <h3
              id="bd-col-notes-title"
              className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--bd-text-primary)]"
            >
              Global Scratchpad
            </h3>

            {/* Add new general note */}
            <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Jot down a thought or idea…"
                aria-label="New global scratchpad note"
                className={inputClass}
              />
              <button
                type="submit"
                disabled={!newNoteText.trim()}
                aria-label="Save note"
                className="press-tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--bd-btn-bg)] text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {notes.length === 0 ? (
              <p className="mt-4 text-center text-sm text-[var(--bd-text-secondary)]">
                Your little thoughts and ideas will find a home here.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {notes.map((note) => {
                  const isEditing = editingNoteId === note.id;
                  const isConverting = convertingNoteId === note.id;

                  if (isEditing) {
                    return (
                      <li
                        key={note.id}
                        className="rounded-[9px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)] p-3"
                      >
                        <form onSubmit={handleSaveNoteEdit} className="space-y-2">
                          <textarea
                            rows={3}
                            value={editNoteText}
                            onChange={(e) => setEditNoteText(e.target.value)}
                            aria-label="Edit scratchpad note"
                            autoFocus
                            className="w-full resize-none rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 py-2 text-sm text-[var(--bd-text-primary)] focus:border-[var(--bd-accent-strong)] focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="press-tactile min-h-[34px] rounded-[7px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={!editNoteText.trim()}
                              className="press-tactile min-h-[34px] rounded-[7px] bg-[var(--bd-btn-bg)] px-3 text-xs font-semibold text-[var(--bd-btn-text)] disabled:opacity-50 cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={note.id}
                      className="rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)]/90 p-3"
                    >
                      <p className="text-sm leading-relaxed text-[var(--bd-text-primary)] whitespace-pre-wrap break-words">
                        {note.content}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bd-border-subtle)] pt-2">
                        <button
                          type="button"
                          onClick={() => startConvertNote(note)}
                          className="press-tactile inline-flex min-h-[34px] items-center gap-1.5 rounded-[7px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-parchment)] px-2.5 text-[11px] font-semibold tracking-[0.03em] uppercase text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-selected)] cursor-pointer"
                        >
                          <Gift className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Turn into gift idea</span>
                        </button>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(note.id);
                              setEditNoteText(note.content);
                            }}
                            aria-label="Edit note"
                            className="press-tactile flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteGlobalNote(note.id)}
                            aria-label="Delete note"
                            className="press-tactile flex h-8 w-8 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Inline Convert-to-Gift Form (preserves original note) */}
                      {isConverting && (
                        <form
                          onSubmit={(e) => handleConfirmConvert(e, note)}
                          className="animate-unveil mt-3 space-y-2 rounded-[8px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-parchment)] p-3"
                        >
                          <p className="text-[11px] text-[var(--bd-text-muted)]">
                            Creates a gift idea while keeping your original note
                            here.
                          </p>
                          <input
                            type="text"
                            required
                            value={convertTitle}
                            onChange={(e) => setConvertTitle(e.target.value)}
                            placeholder="Gift name or description"
                            aria-label="Gift name from note"
                            className={inputClass}
                          />
                          <select
                            value={convertRecipient}
                            onChange={(e) => setConvertRecipient(e.target.value)}
                            aria-label="Recipient for converted gift"
                            className={inputClass}
                          >
                            <option value="">Leave unassigned</option>
                            {activeFriends.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                          <select
                            value={convertPlatform}
                            onChange={(e) => setConvertPlatform(e.target.value)}
                            aria-label="Platform for converted gift"
                            className={inputClass}
                          >
                            <option value="">No platform (optional)</option>
                            {SHOPPING_PLATFORMS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="url"
                            value={convertLink}
                            onChange={(e) => setConvertLink(e.target.value)}
                            placeholder="Product or search link (optional)"
                            aria-label="Link for converted gift"
                            className={inputClass}
                          />
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setConvertingNoteId(null)}
                              className="press-tactile min-h-[34px] rounded-[7px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={!convertTitle.trim()}
                              className="press-tactile min-h-[34px] rounded-[7px] bg-[var(--bd-btn-bg)] px-3 text-xs font-semibold text-[var(--bd-btn-text)] disabled:opacity-50 cursor-pointer"
                            >
                              Save gift idea
                            </button>
                          </div>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
