import React, { useState } from 'react';
import { Check, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { GiftIdea } from '@/src/types';
import { PLATFORM_MAP, sanitizeExternalUrl } from '@/src/utils/shoppingPlatforms';

interface GiftIdeasSectionProps {
  ideas: GiftIdea[];
  onAddIdea: (input: { title: string; note?: string }) => void;
  onUpdateIdea: (ideaId: string, patch: { title: string; note?: string }) => void;
  onDeleteIdea: (ideaId: string) => void;
}

export function GiftIdeasSection({
  ideas,
  onAddIdea,
  onUpdateIdea,
  onDeleteIdea,
}: GiftIdeasSectionProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNote, setEditNote] = useState('');

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    onAddIdea({ title: newTitle, note: newNote });
    setNewTitle('');
    setNewNote('');
    setIsAdding(false);
  };

  const startEdit = (idea: GiftIdea) => {
    setEditingId(idea.id);
    setEditTitle(idea.title);
    setEditNote(idea.note ?? '');
  };

  const handleSaveEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingId || !editTitle.trim()) return;
    onUpdateIdea(editingId, { title: editTitle, note: editNote });
    setEditingId(null);
    setEditTitle('');
    setEditNote('');
  };

  const inputClass =
    'min-h-[44px] w-full rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm';

  return (
    <PaperSurface variant="scrap" silhouette="alt" className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Gift Ideas for Them
          </h2>
          {ideas.length > 0 && (
            <p className="mt-0.5 text-xs text-[var(--bd-text-muted)] tabular-nums">
              {ideas.length} {ideas.length === 1 ? 'idea' : 'ideas'} saved
            </p>
          )}
        </div>

        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="press-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add idea</span>
          </button>
        )}
      </div>

      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="animate-unveil mt-4 space-y-2.5 rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] p-3.5"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Gift idea (e.g., Linen sketchbook)"
            aria-label="Gift idea title"
            autoFocus
            className={inputClass}
          />
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Short note (optional)"
            aria-label="Gift idea note"
            className={inputClass}
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewTitle('');
                setNewNote('');
              }}
              className="press-tactile inline-flex min-h-[40px] items-center rounded-[8px] px-3 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="press-tactile inline-flex min-h-[40px] items-center rounded-[8px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-50 cursor-pointer"
            >
              Save idea
            </button>
          </div>
        </form>
      )}

      {ideas.length === 0 && !isAdding ? (
        <p className="mt-4 text-sm text-[var(--bd-text-secondary)]">
          No gift ideas yet. Save little hints here whenever you notice something
          they’d love.
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {ideas.map((idea) => {
            const isEditing = editingId === idea.id;

            if (isEditing) {
              return (
                <li key={idea.id}>
                  <form
                    onSubmit={handleSaveEdit}
                    className="space-y-2 rounded-[10px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)] p-3"
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="Edit gift idea title"
                      autoFocus
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Short note (optional)"
                      aria-label="Edit gift idea note"
                      className={inputClass}
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="press-tactile inline-flex min-h-[38px] items-center gap-1 rounded-[7px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="submit"
                        disabled={!editTitle.trim()}
                        className="press-tactile inline-flex min-h-[38px] items-center gap-1 rounded-[7px] bg-[var(--bd-btn-bg)] px-3.5 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                    </div>
                  </form>
                </li>
              );
            }

            const safeLink = sanitizeExternalUrl(idea.link);
            const platformLabel = idea.platform
              ? PLATFORM_MAP[idea.platform]?.name
              : null;

            return (
              <li
                key={idea.id}
                className="flex items-start justify-between gap-3 rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium leading-snug text-[var(--bd-text-primary)]">
                    {idea.title}
                  </p>
                  {idea.note && (
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
                      {idea.note}
                    </p>
                  )}
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[var(--bd-accent-strong)] hover:underline"
                    >
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{platformLabel ? `Open on ${platformLabel}` : 'Open link'}</span>
                    </a>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(idea)}
                    aria-label={`Edit gift idea ${idea.title}`}
                    className="press-tactile flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteIdea(idea.id)}
                    aria-label={`Delete gift idea ${idea.title}`}
                    className="press-tactile flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PaperSurface>
  );
}
