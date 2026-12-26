import { useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  BellOff,
  CheckSquare,
  ExternalLink,
  Feather,
  MessageCircle,
  Pencil,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import { WashiTape } from '@/src/components/ScrapbookDecor';
import { SectionPlaceholder } from '@/src/components/SectionPlaceholder';
import { PermanentDeleteDialog } from '@/src/features/budstash/PermanentDeleteDialog';
import type {
  AppSettings,
  FriendRecord,
  PerPersonReminder,
} from '@/src/types';
import {
  computeBirthdayMeta,
  formatDaysRemainingLabel,
  getZodiacForApproximate,
} from '@/src/utils/birthday';
import { formatArchivedDate, isFriendArchived } from '@/src/utils/budStash';
import { getWhatsAppHref } from '@/src/utils/contact';
import { formatReminderIntervalLabel } from '@/src/utils/reminders';
import { sanitizeExternalUrl } from '@/src/utils/shoppingPlatforms';
import { FriendReminderSection } from './FriendReminderSection';
import { GiftIdeasSection } from './GiftIdeasSection';
import { PreparationChecklistSection } from './PreparationChecklistSection';

interface FriendProfileViewProps {
  friend: FriendRecord | null;
  globalSettings: AppSettings;
  scrollToChecklist?: boolean;
  onChecklistScrolled?: () => void;
  onBack: () => void;
  onEdit: (friendId: string) => void;
  onOpenWishingCorner: (friendId: string) => void;
  onMoveToBudStash?: (friendId: string) => void;
  onRestoreFromBudStash?: (friendId: string) => void;
  onPermanentlyDelete?: (friendId: string) => void;
  onChangeReminder: (friendId: string, reminder: PerPersonReminder) => void;
  onAddGiftIdea: (friendId: string, input: { title: string; note?: string }) => void;
  onUpdateGiftIdea: (
    friendId: string,
    ideaId: string,
    patch: { title: string; note?: string }
  ) => void;
  onDeleteGiftIdea: (friendId: string, ideaId: string) => void;
  onAddPreparationTask: (friendId: string, title: string) => void;
  onTogglePreparationTask: (friendId: string, taskId: string) => void;
  onUpdatePreparationTask: (
    friendId: string,
    taskId: string,
    title: string
  ) => void;
  onDeletePreparationTask: (friendId: string, taskId: string) => void;
}

export function FriendProfileView({
  friend,
  globalSettings,
  scrollToChecklist = false,
  onChecklistScrolled,
  onBack,
  onEdit,
  onOpenWishingCorner,
  onMoveToBudStash,
  onRestoreFromBudStash,
  onPermanentlyDelete,
  onChangeReminder,
  onAddGiftIdea,
  onUpdateGiftIdea,
  onDeleteGiftIdea,
  onAddPreparationTask,
  onTogglePreparationTask,
  onUpdatePreparationTask,
  onDeletePreparationTask,
}: FriendProfileViewProps) {
  const [confirmPermanentDelete, setConfirmPermanentDelete] = useState(false);

  const archived = isFriendArchived(friend);

  useEffect(() => {
    if (!friend || archived || !scrollToChecklist) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('bd-preparation-checklist');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      onChecklistScrolled?.();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [friend, archived, scrollToChecklist, onChecklistScrolled]);

  if (!friend) {
    return (
      <SectionPlaceholder
        title="Person not found"
        plannedFor="Friend Profile"
        summary="This page could not be opened. Return to your home page to choose another person."
        onBack={onBack}
      />
    );
  }

  const meta = computeBirthdayMeta(friend.birthday);
  const approxZodiac =
    friend.birthday.type === 'approximate'
      ? getZodiacForApproximate(friend.birthday)
      : null;

  const details = friend.personalDetails ?? {};
  const whatsappRaw = (details.whatsapp ?? details.phone ?? '').trim();
  const whatsappHref = getWhatsAppHref(whatsappRaw);

  const hobbiesDisplay =
    details.hobbiesText?.trim() ||
    (Array.isArray(details.hobbies) && details.hobbies.length > 0
      ? details.hobbies.join(', ')
      : '');

  // Manual age if entered, otherwise computed current/turning age if exact birth year is known
  const enteredAge = details.age?.trim() || '';
  const ageHeadline = enteredAge
    ? `Age ${enteredAge}`
    : meta.ageTurning !== null
      ? meta.isToday
        ? `Turning ${meta.ageTurning} today`
        : `Turning ${meta.ageTurning}`
      : null;

  // Render ONLY non-empty personal information rows
  const infoItems: { label: string; value: string }[] = [
    enteredAge ? { label: 'Age', value: enteredAge } : null,
    whatsappRaw ? { label: 'WhatsApp', value: whatsappRaw } : null,
    details.shoeSize?.trim()
      ? { label: 'Shoe size', value: details.shoeSize.trim() }
      : null,
    details.shirtSize?.trim()
      ? { label: 'T-shirt size', value: details.shirtSize.trim() }
      : null,
    details.favoriteColor?.trim()
      ? { label: 'Favourite colour', value: details.favoriteColor.trim() }
      : null,
    details.favoriteFood?.trim()
      ? { label: 'Favourite food', value: details.favoriteFood.trim() }
      : null,
    hobbiesDisplay
      ? { label: 'Hobbies and interests', value: hobbiesDisplay }
      : null,
    details.otherPreferences?.trim()
      ? { label: 'Other preferences', value: details.otherPreferences.trim() }
      : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  const hasNotesOrTags =
    friend.tags.length > 0 || Boolean(friend.notes?.trim());

  const birthdayStatusLabel = meta.isApproximate
    ? 'Approximate birthday'
    : 'Exact birthday';

  const zodiacSummary = meta.zodiac
    ? `${meta.zodiac.symbol} ${meta.zodiac.name}`
    : approxZodiac?.status === 'certain' && approxZodiac.sign
      ? `${approxZodiac.sign.symbol} ${approxZodiac.sign.name} (within range)`
      : approxZodiac
        ? approxZodiac.message
        : null;

  const countdownSubtext = meta.isApproximate
    ? 'Estimated window — exact date not confirmed'
    : meta.isToday
      ? 'Today is their BUD-DAY'
      : 'Until their next BUD-DAY';

  const archivedDateLabel = formatArchivedDate(
    friend.archivedAt ?? friend.deletedAt
  );
  const savedReminderSummary = friend.reminder?.enabled === false
    ? 'Turned off for this person'
    : friend.reminder?.hasCustomOverride
      ? friend.reminder.daysBefore.length > 0
        ? friend.reminder.daysBefore
            .map(formatReminderIntervalLabel)
            .join(' · ')
        : 'Custom (no days selected)'
      : 'Using your default reminder schedule';

  return (
    <article className="animate-unveil mx-auto w-full max-w-3xl px-4 pb-28 pt-3 sm:px-6">
      {/* Top action bar: Back + Edit (active only) or Restore (archived only) */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{archived ? 'Back to BUD-STASH' : 'Back to home'}</span>
        </button>

        {!archived ? (
          <button
            type="button"
            onClick={() => onEdit(friend.id)}
            className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Edit</span>
          </button>
        ) : (
          onRestoreFromBudStash && (
            <button
              type="button"
              onClick={() => onRestoreFromBudStash(friend.id)}
              className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[9px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold tracking-[0.04em] uppercase text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Restore</span>
            </button>
          )
        )}
      </div>

      {/* Archive-aware calm notice banner (read-only mode) */}
      {archived && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-dashed border-[var(--bd-border-strong)] bg-[var(--bd-surface-parchment)]/85 px-4 py-3 text-sm text-[var(--bd-text-secondary)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <Archive
              className="h-4 w-4 shrink-0 text-[var(--bd-accent-strong)]"
              aria-hidden="true"
            />
            <span>
              Kept safely in <strong className="font-semibold text-[var(--bd-text-primary)]">BUD-STASH</strong>{' '}
              since {archivedDateLabel}. Read-only archive view — reminders are paused.
            </span>
          </span>
        </div>
      )}

      {/* A. Scrapbook Profile Header */}
      <PaperSurface
        variant="parchment"
        silhouette="primary"
        className="relative p-5 sm:p-8"
      >
        <WashiTape className="absolute -top-2 left-8 -rotate-[1.5deg]" />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <AvatarBadge
              name={friend.name}
              photoDataUrl={friend.photoDataUrl}
              size="lg"
              className={`sm:h-24 sm:w-24 sm:text-3xl ${archived ? 'opacity-90' : ''}`}
            />
            <div className="min-w-0">
              {friend.relationship && (
                <p className="text-xs font-semibold tracking-[0.05em] text-[var(--bd-text-muted)]">
                  {friend.relationship}
                </p>
              )}
              <h1 className="font-display mt-0.5 text-3xl font-medium leading-tight tracking-tight text-[var(--bd-text-primary)] break-words sm:text-4xl">
                {friend.name}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--bd-text-secondary)] tabular-nums">
                <span className="font-medium text-[var(--bd-text-primary)]">
                  {meta.formattedDate}
                </span>
                <span aria-hidden="true">·</span>
                <span>{birthdayStatusLabel}</span>
                {ageHeadline && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{ageHeadline}</span>
                  </>
                )}
              </div>
              {zodiacSummary && (
                <p className="mt-1 text-xs text-[var(--bd-text-secondary)]">
                  {zodiacSummary}
                </p>
              )}
            </div>
          </div>

          {!archived && (
            <div className="flex items-center justify-between gap-4 border-t border-[var(--bd-border-subtle)] pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0 sm:text-right shrink-0">
              <div>
                <div className="font-display text-2xl font-medium leading-none text-[var(--bd-text-primary)] tabular-nums sm:text-3xl">
                  {formatDaysRemainingLabel(
                    meta.daysRemaining,
                    meta.isApproximate
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--bd-text-muted)]">
                  {countdownSubtext}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => onOpenWishingCorner(friend.id)}
                  className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Feather className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>The Wishing Corner</span>
                </button>

                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[var(--bd-btn-bg)] px-3.5 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </PaperSurface>

      <div className="mt-6 space-y-5">
        {/* B. Personal Information — only shown when at least one detail exists */}
        {infoItems.length > 0 && (
          <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
            <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
              Personal Details
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {infoItems.map((item) => (
                <div
                  key={item.label}
                  className="border-b border-[var(--bd-border-subtle)] pb-2.5 last:border-b-0"
                >
                  <dt className="text-xs font-medium text-[var(--bd-text-muted)]">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-[15px] leading-snug text-[var(--bd-text-primary)] break-words">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </PaperSurface>
        )}

        {/* C. Little Things About Them (Tags + Notes) */}
        {hasNotesOrTags && (
          <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
            <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
              Little Things About Them
            </h2>

            {friend.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--bd-text-secondary)]">
                {friend.tags.map((tag, index) => (
                  <span key={tag} className="inline-flex items-center gap-2">
                    {index > 0 && (
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                    )}
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            )}

            {friend.notes?.trim() && (
              <p
                className={`text-[15px] leading-relaxed text-[var(--bd-text-primary)] whitespace-pre-wrap ${
                  friend.tags.length > 0
                    ? 'mt-4 border-t border-[var(--bd-border-subtle)] pt-4'
                    : 'mt-3'
                }`}
              >
                {friend.notes}
              </p>
            )}
          </PaperSurface>
        )}

        {/* D, E, F: Active editable sections vs read-only archived snapshots */}
        {!archived ? (
          <>
            <GiftIdeasSection
              ideas={friend.giftIdeas}
              onAddIdea={(input) => onAddGiftIdea(friend.id, input)}
              onUpdateIdea={(ideaId, patch) =>
                onUpdateGiftIdea(friend.id, ideaId, patch)
              }
              onDeleteIdea={(ideaId) => onDeleteGiftIdea(friend.id, ideaId)}
            />

            <PreparationChecklistSection
              tasks={friend.preparationChecklist ?? []}
              onAddTask={(title) => onAddPreparationTask(friend.id, title)}
              onToggleTask={(taskId) => onTogglePreparationTask(friend.id, taskId)}
              onUpdateTask={(taskId, title) =>
                onUpdatePreparationTask(friend.id, taskId, title)
              }
              onDeleteTask={(taskId) => onDeletePreparationTask(friend.id, taskId)}
            />

            <FriendReminderSection
              friend={friend}
              globalSettings={globalSettings}
              onChangeReminder={(next) => onChangeReminder(friend.id, next)}
            />

            {onMoveToBudStash && (
              <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[var(--bd-border-subtle)] bg-[var(--bd-surface-elevated)]/55 px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--bd-text-primary)]">
                    Take a break from the active list?
                  </p>
                  <p className="text-xs text-[var(--bd-text-muted)]">
                    Moving them to BUD-STASH keeps all details safely archived until you restore them.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onMoveToBudStash(friend.id)}
                  className="press-tactile inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-parchment)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-selected)] whitespace-nowrap cursor-pointer"
                >
                  <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Move to BUD-STASH</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            {friend.giftIdeas.length > 0 && (
              <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
                <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
                  Preserved Gift Ideas
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {friend.giftIdeas.map((idea) => {
                    const safeLink = sanitizeExternalUrl(idea.link);
                    return (
                      <li
                        key={idea.id}
                        className="flex items-start justify-between gap-3 rounded-[9px] border border-[var(--bd-border-subtle)] bg-[var(--bd-surface-elevated)]/75 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--bd-text-primary)] break-words">
                            {idea.title}
                          </p>
                          {idea.note && (
                            <p className="mt-0.5 text-xs text-[var(--bd-text-secondary)] break-words">
                              {idea.note}
                            </p>
                          )}
                        </div>
                        {safeLink && (
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open link for ${idea.title}`}
                            className="press-tactile flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-[var(--bd-accent-strong)] hover:bg-[var(--bd-surface-secondary)]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </PaperSurface>
            )}

            {(friend.preparationChecklist ?? []).length > 0 && (
              <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
                <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
                  Preserved Preparation Checklist
                </h2>
                <ul className="mt-3 space-y-2">
                  {(friend.preparationChecklist ?? []).map((task) => (
                    <li
                      key={task.id}
                      className="flex items-center gap-2.5 text-sm text-[var(--bd-text-secondary)]"
                    >
                      {task.completed ? (
                        <CheckSquare
                          className="h-4 w-4 shrink-0 text-[var(--bd-accent-strong)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="h-4 w-4 shrink-0 opacity-60"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={task.completed ? 'line-through opacity-75' : 'text-[var(--bd-text-primary)]'}
                      >
                        {task.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </PaperSurface>
            )}

            <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
              <div className="flex items-center gap-2.5 text-[var(--bd-text-primary)]">
                <BellOff
                  className="h-4 w-4 shrink-0 text-[var(--bd-text-muted)]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-lg font-medium">
                  Reminders paused while archived
                </h2>
              </div>
              <p className="mt-1.5 text-xs text-[var(--bd-text-secondary)]">
                Saved preference kept for restoration: {savedReminderSummary}.
              </p>
            </PaperSurface>

            {onPermanentlyDelete && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-red-500/20 bg-red-500/5 px-4 py-3.5 sm:px-5">
                <p className="text-xs text-[var(--bd-text-secondary)]">
                  Restore to bring them back to your active list, or erase permanently.
                </p>
                <div className="flex items-center gap-2">
                  {onRestoreFromBudStash && (
                    <button
                      type="button"
                      onClick={() => onRestoreFromBudStash(friend.id)}
                      className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[var(--bd-btn-bg)] px-3.5 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Restore</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setConfirmPermanentDelete(true)}
                    className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-red-500/35 px-3.5 text-xs font-semibold uppercase tracking-[0.03em] text-red-700 hover:bg-red-500/10 dark:text-red-400 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Permanently Delete</span>
                  </button>
                </div>
              </div>
            )}

            <PermanentDeleteDialog
              friendName={confirmPermanentDelete ? friend.name : null}
              onCancel={() => setConfirmPermanentDelete(false)}
              onConfirm={() => {
                setConfirmPermanentDelete(false);
                onPermanentlyDelete?.(friend.id);
              }}
            />
          </>
        )}
      </div>
    </article>
  );
}
