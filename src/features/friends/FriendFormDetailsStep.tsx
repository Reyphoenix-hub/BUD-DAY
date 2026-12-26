import React, { useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Camera, Plus, Trash2, X } from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { DuplicateMatch } from '@/src/types';
import { computeBirthdayMeta } from '@/src/utils/birthday';
import { compressImageFile } from '@/src/utils/contact';

export interface FriendDetailsDraft {
  relationshipChoice: string;
  customRelationship: string;
  age: string;
  whatsapp: string;
  shoeSize: string;
  shirtSize: string;
  favoriteColor: string;
  favoriteFood: string;
  hobbiesText: string;
  otherPreferences: string;
  tags: string[];
  notes: string;
  photoDataUrl: string | null;
}

const RELATIONSHIP_OPTIONS = [
  'Friend',
  'Best Friend',
  'Family',
  'Cousin',
  'Classmate',
  'Colleague',
  'Teacher',
  'Other',
];

const SUGGESTED_TAGS = [
  'Childhood friend',
  'School',
  'Football',
  'Music lover',
  'Family',
  'Important',
];

interface FriendFormDetailsStepProps {
  name: string;
  isEditing: boolean;
  draft: FriendDetailsDraft;
  existingTags: string[];
  duplicateMatches: DuplicateMatch[];
  onDraftChange: (patch: Partial<FriendDetailsDraft>) => void;
  onReviewDuplicate: (friendId: string) => void;
  onBack: () => void;
  onSave: () => void;
}

export function FriendFormDetailsStep({
  name,
  isEditing,
  draft,
  existingTags,
  duplicateMatches,
  onDraftChange,
  onReviewDuplicate,
  onBack,
  onSave,
}: FriendFormDetailsStepProps) {
  const [tagInput, setTagInput] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reusableTags = Array.from(
    new Set([...existingTags, ...SUGGESTED_TAGS])
  ).filter(
    (tag) =>
      !draft.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
  );

  const addTag = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (draft.tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTagInput('');
      return;
    }
    onDraftChange({ tags: [...draft.tags, cleaned] });
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    onDraftChange({
      tags: draft.tags.filter((t) => t !== tagToRemove),
    });
  };

  const handlePhotoSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setIsReadingPhoto(true);
    try {
      const dataUrl = await compressImageFile(file);
      onDraftChange({ photoDataUrl: dataUrl });
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Could not load that image.'
      );
    } finally {
      setIsReadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave();
  };

  const inputClass =
    'min-h-[46px] w-full rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3.5 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="px-1">
        <h1 className="font-display text-2xl font-medium leading-snug text-[var(--bd-text-primary)] sm:text-3xl">
          Let’s remember the little things.
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
          Small details make remembering someone more meaningful. Add whatever you
          know. Everything here is optional.
        </p>
      </div>

      {/* E. Profile Picture */}
      <PaperSurface variant="parchment" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <AvatarBadge
            name={name || '?'}
            photoDataUrl={draft.photoDataUrl}
            size="lg"
          />

          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-[var(--bd-text-primary)]">
              Profile picture{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">
                (optional)
              </span>
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="sr-only"
                id="budday-photo-upload"
              />
              <button
                type="button"
                disabled={isReadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className="press-tactile inline-flex min-h-[42px] items-center gap-2 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isReadingPhoto
                    ? 'Loading…'
                    : draft.photoDataUrl
                      ? 'Replace photo'
                      : 'Add photo'}
                </span>
              </button>

              {draft.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => onDraftChange({ photoDataUrl: null })}
                  className="press-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] px-3 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
            {photoError && (
              <p className="mt-2 text-xs text-[var(--bd-text-primary)]">{photoError}</p>
            )}
          </div>
        </div>
      </PaperSurface>

      {/* A. Relationship */}
      <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-[var(--bd-text-primary)]">
          How do you know them?{' '}
          <span className="font-normal text-[var(--bd-text-muted)]">
            (optional)
          </span>
        </h2>

        <div className="mt-3 flex flex-wrap gap-2">
          {RELATIONSHIP_OPTIONS.map((option) => {
            const active = draft.relationshipChoice === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() =>
                  onDraftChange({
                    relationshipChoice: active ? '' : option,
                    ...(option !== 'Other' ? { customRelationship: '' } : {}),
                  })
                }
                className={`press-tactile min-h-[40px] rounded-[9px] border px-3.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                    : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {draft.relationshipChoice === 'Other' && (
          <div className="mt-3">
            <label
              htmlFor="bd-custom-relationship"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Custom label
            </label>
            <input
              id="bd-custom-relationship"
              type="text"
              value={draft.customRelationship}
              onChange={(e) =>
                onDraftChange({ customRelationship: e.target.value })
              }
              placeholder="e.g., Mentor, Neighbor, Gym buddy"
              className={inputClass}
            />
          </div>
        )}
      </PaperSurface>

      {/* B. Little Things About Them */}
      <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
        <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
          Little Things About Them
        </h2>
        <p className="mt-1 text-xs text-[var(--bd-text-muted)]">
          Every field below is optional.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bd-detail-age"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Age <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-age"
              type="number"
              min="0"
              max="130"
              inputMode="numeric"
              value={draft.age}
              onChange={(e) => onDraftChange({ age: e.target.value })}
              placeholder="e.g., 26"
              className={`${inputClass} tabular-nums`}
            />
          </div>

          <div>
            <label
              htmlFor="bd-detail-whatsapp"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              WhatsApp number{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-whatsapp"
              type="tel"
              inputMode="tel"
              value={draft.whatsapp}
              onChange={(e) => onDraftChange({ whatsapp: e.target.value })}
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="bd-detail-shoe"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Shoe size{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-shoe"
              type="text"
              value={draft.shoeSize}
              onChange={(e) => onDraftChange({ shoeSize: e.target.value })}
              placeholder="e.g., UK 8"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="bd-detail-shirt"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              T-shirt size{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-shirt"
              type="text"
              value={draft.shirtSize}
              onChange={(e) => onDraftChange({ shirtSize: e.target.value })}
              placeholder="e.g., M, L, Oversized XL"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="bd-detail-color"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Favourite colour{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-color"
              type="text"
              value={draft.favoriteColor}
              onChange={(e) => onDraftChange({ favoriteColor: e.target.value })}
              placeholder="e.g., Sage green"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="bd-detail-food"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Favourite food{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-food"
              type="text"
              value={draft.favoriteFood}
              onChange={(e) => onDraftChange({ favoriteFood: e.target.value })}
              placeholder="e.g., Masala dosa, dark chocolate"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="bd-detail-hobbies"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Hobbies and interests{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-hobbies"
              type="text"
              value={draft.hobbiesText}
              onChange={(e) => onDraftChange({ hobbiesText: e.target.value })}
              placeholder="e.g., Sketching, running, indie films"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="bd-detail-other"
              className="mb-1 block text-xs font-medium text-[var(--bd-text-secondary)]"
            >
              Other personal preferences{' '}
              <span className="font-normal text-[var(--bd-text-muted)]">· optional</span>
            </label>
            <input
              id="bd-detail-other"
              type="text"
              value={draft.otherPreferences}
              onChange={(e) =>
                onDraftChange({ otherPreferences: e.target.value })
              }
              placeholder="e.g., Prefers handwritten cards over big gifts"
              className={inputClass}
            />
          </div>
        </div>
      </PaperSurface>

      {/* C. Tags */}
      <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-[var(--bd-text-primary)]">
          Tags{' '}
          <span className="font-normal text-[var(--bd-text-muted)]">
            (optional)
          </span>
        </h2>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag(tagInput);
              }
            }}
            placeholder="Add a tag"
            aria-label="Add a custom tag"
            className={`${inputClass} flex-1 min-w-0`}
          />
          <button
            type="button"
            onClick={() => addTag(tagInput)}
            className="press-tactile inline-flex min-h-[46px] items-center justify-center gap-1 rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        {draft.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {draft.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => removeTag(tag)}
                className="press-tactile inline-flex min-h-[34px] items-center gap-1.5 rounded-[7px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] px-2.5 text-xs font-medium text-[var(--bd-text-primary)] cursor-pointer"
                aria-label={`Remove tag ${tag}`}
              >
                <span>{tag}</span>
                <X className="h-3 w-3 opacity-75" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        {reusableTags.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-[var(--bd-text-muted)]">
              Suggestions:
            </span>
            {reusableTags.slice(0, 8).map((tag) => (
              <button
                key={`s-${tag}`}
                type="button"
                onClick={() => addTag(tag)}
                className="press-tactile min-h-[32px] rounded-[7px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-2.5 text-[11px] font-medium text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
              >
                + {tag}
              </button>
            ))}
          </div>
        )}
      </PaperSurface>

      {/* D. Notes */}
      <PaperSurface variant="scrap" className="p-5 sm:p-6">
        <label
          htmlFor="bd-friend-notes"
          className="block text-sm font-semibold text-[var(--bd-text-primary)]"
        >
          Notes{' '}
          <span className="font-normal text-[var(--bd-text-muted)]">
            (optional)
          </span>
        </label>
        <textarea
          id="bd-friend-notes"
          rows={4}
          value={draft.notes}
          onChange={(e) => onDraftChange({ notes: e.target.value })}
          placeholder="Anything else worth remembering about them..."
          className="mt-2 w-full resize-none rounded-[6px] bg-transparent text-[15px] leading-[28px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:outline-none sm:text-sm sm:leading-[28px]"
        />
      </PaperSurface>

      {/* 4. Discreet Duplicate Detection Warning */}
      {duplicateMatches.length > 0 && (
        <div
          role="alert"
          className="paper-parchment rounded-[12px] border border-[var(--bd-accent-strong)] p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--bd-accent-strong)]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--bd-text-primary)]">
                A similar person may already be in your collection
              </p>
              <ul className="mt-2 space-y-2">
                {duplicateMatches.map(({ friend, reason }) => {
                  const meta = computeBirthdayMeta(friend.birthday);
                  return (
                    <li
                      key={friend.id}
                      className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bd-border-subtle)] pt-2 first:border-t-0 first:pt-0"
                    >
                      <div className="text-xs text-[var(--bd-text-secondary)]">
                        <span className="font-semibold text-[var(--bd-text-primary)]">
                          {friend.name}
                        </span>{' '}
                        · {meta.formattedDate} · {reason}
                      </div>
                      <button
                        type="button"
                        onClick={() => onReviewDuplicate(friend.id)}
                        className="press-tactile inline-flex min-h-[34px] items-center rounded-[7px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-medium text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
                      >
                        Review entry
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2.5 text-xs text-[var(--bd-text-muted)]">
                You can still save below if this is someone different.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation & Finish */}
      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-5 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          className="press-tactile inline-flex min-h-[48px] items-center justify-center rounded-[10px] bg-[var(--bd-btn-bg)] px-7 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
        >
          {isEditing
            ? duplicateMatches.length > 0
              ? 'Save changes anyway'
              : 'Save changes'
            : duplicateMatches.length > 0
              ? 'Save to BUD-DAY anyway'
              : 'Save to BUD-DAY'}
        </button>
      </div>
    </form>
  );
}
