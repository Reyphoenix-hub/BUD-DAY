import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cake,
  Camera,
  Check,
  Pencil,
  Trash2,
  User,
} from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import { WashiTape } from '@/src/components/ScrapbookDecor';
import type { ExactBirthday, UserProfile } from '@/src/types';
import {
  computeBirthdayMeta,
  formatExactBirthdayToInput,
  isLeapYear,
  parseExactBirthdayFromInput,
  startOfLocalDay,
} from '@/src/utils/birthday';
import { compressImageFile } from '@/src/utils/contact';
import { getInitials } from '@/src/utils/format';

interface MyProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (patch: {
    name?: string;
    birthday?: ExactBirthday | null;
    photoDataUrl?: string | null;
  }) => void;
  onSavedToast?: (message: string) => void;
  onBack: () => void;
}

const MAX_NAME_LENGTH = 80;

function formatFullBirthDate(birthday: ExactBirthday): string {
  const meta = computeBirthdayMeta(birthday);
  if (typeof birthday.year === 'number' && birthday.year > 1890) {
    return `${meta.formattedDate}, ${birthday.year}`;
  }
  return meta.formattedDate;
}

export function MyProfileView({
  profile,
  onSaveProfile,
  onSavedToast,
  onBack,
}: MyProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftDate, setDraftDate] = useState(
    formatExactBirthdayToInput(profile.birthday)
  );
  const [draftPhoto, setDraftPhoto] = useState<string | null>(
    profile.photoDataUrl ?? null
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [inlineSaved, setInlineSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const birthdayInputRef = useRef<HTMLInputElement>(null);
  const focusBirthdayRef = useRef(false);

  // Keep view state cleanly aligned if profile changes externally
  useEffect(() => {
    setImgFailed(false);
  }, [profile.photoDataUrl, draftPhoto]);

  // Focus birthday field when arriving via "ADD MY BIRTHDAY"
  useEffect(() => {
    if (isEditing && focusBirthdayRef.current) {
      focusBirthdayRef.current = false;
      window.setTimeout(() => {
        birthdayInputRef.current?.focus();
      }, 60);
    }
  }, [isEditing]);

  // Live metadata from saved profile (single source of truth for view mode)
  const savedMeta = useMemo(
    () => (profile.birthday ? computeBirthdayMeta(profile.birthday) : null),
    [profile.birthday]
  );

  // Live preview metadata while editing
  const draftParsedBirthday = useMemo(
    () => parseExactBirthdayFromInput(draftDate),
    [draftDate]
  );
  const draftMeta = useMemo(
    () => (draftParsedBirthday ? computeBirthdayMeta(draftParsedBirthday) : null),
    [draftParsedBirthday]
  );

  const todayIso = useMemo(() => {
    const t = startOfLocalDay(new Date());
    const y = String(t.getFullYear()).padStart(4, '0');
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const d = String(t.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const savedDateInput = formatExactBirthdayToInput(profile.birthday);
  const isDirty =
    isEditing &&
    (draftName.trim() !== profile.name.trim() ||
      draftDate !== savedDateInput ||
      draftPhoto !== (profile.photoDataUrl ?? null));

  const startEditing = (focusBirthday = false) => {
    setDraftName(profile.name);
    setDraftDate(formatExactBirthdayToInput(profile.birthday));
    setDraftPhoto(profile.photoDataUrl ?? null);
    setPhotoError(null);
    setFormError(null);
    setConfirmDiscard(false);
    focusBirthdayRef.current = focusBirthday;
    setIsEditing(true);
  };

  const resetAndCloseEdit = () => {
    setDraftName(profile.name);
    setDraftDate(formatExactBirthdayToInput(profile.birthday));
    setDraftPhoto(profile.photoDataUrl ?? null);
    setPhotoError(null);
    setFormError(null);
    setConfirmDiscard(false);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    resetAndCloseEdit();
  };

  const handleBack = () => {
    if (isEditing && isDirty) {
      setConfirmDiscard(true);
      return;
    }
    onBack();
  };

  const handlePhotoSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setIsReadingPhoto(true);
    try {
      const dataUrl = await compressImageFile(file);
      setDraftPhoto(dataUrl);
      setImgFailed(false);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : 'Could not load that image. Please try another photo.'
      );
    } finally {
      setIsReadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = draftName.trim();
    if (trimmedName.length > MAX_NAME_LENGTH) {
      setFormError(`Please keep your name under ${MAX_NAME_LENGTH} characters.`);
      return;
    }

    let nextBirthday: ExactBirthday | null = null;
    if (draftDate) {
      const parsed = parseExactBirthdayFromInput(draftDate);
      if (!parsed) {
        setFormError('Please enter a valid date of birth.');
        return;
      }
      if (draftDate > todayIso) {
        setFormError('Your date of birth cannot be in the future.');
        return;
      }
      nextBirthday = parsed;
    }

    onSaveProfile({
      name: trimmedName,
      birthday: nextBirthday,
      photoDataUrl: draftPhoto,
    });

    setConfirmDiscard(false);
    setIsEditing(false);
    setInlineSaved(true);
    onSavedToast?.('Profile saved.');
    window.setTimeout(() => setInlineSaved(false), 2600);
  };

  const activePhoto = isEditing ? draftPhoto : profile.photoDataUrl ?? null;
  const activeName = isEditing ? draftName.trim() : profile.name.trim();
  const showAvatarImage = Boolean(activePhoto && !imgFailed);
  const currentYearIsLeap = isLeapYear(new Date().getFullYear());
  const isSavedFeb29 =
    profile.birthday?.month === 2 && profile.birthday?.day === 29;
  const isDraftFeb29 =
    draftParsedBirthday?.month === 2 && draftParsedBirthday?.day === 29;

  const inputClass =
    'mt-1.5 min-h-[46px] w-full rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3.5 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm';

  return (
    <section className="animate-unveil mx-auto w-full max-w-2xl px-4 pb-28 pt-3 sm:px-6">
      {/* Top Action Bar */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>

        {!isEditing && (
          <button
            type="button"
            onClick={() => startEditing(false)}
            className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold tracking-[0.04em] uppercase text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* Heading */}
      <header className="mb-6">
        <p className="font-hand text-2xl leading-none text-[var(--bd-accent-strong)]">
          a page for you
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-medium tracking-[0.03em] text-[var(--bd-text-primary)] sm:text-4xl">
          My Profile
        </h1>
      </header>

      {/* Lightweight inline saved note when not editing */}
      {inlineSaved && !isEditing && (
        <div
          role="status"
          aria-live="polite"
          className="animate-unveil mb-4 inline-flex items-center gap-2 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--bd-text-primary)]"
        >
          <Check className="h-3.5 w-3.5 text-[var(--bd-accent-strong)]" aria-hidden="true" />
          <span>Your profile has been saved.</span>
        </div>
      )}

      {!isEditing ? (
        <div className="space-y-5">
          {/* Primary Journal Identity Card */}
          <PaperSurface
            variant="parchment"
            silhouette="primary"
            className="relative p-6 sm:p-8"
          >
            <WashiTape className="absolute -top-2 left-8 -rotate-[1.6deg]" />

            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left sm:gap-6">
              {/* Portrait frame */}
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[14px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-primary)] p-1 shadow-[var(--bd-shadow-md)] sm:h-28 sm:w-28">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[10px] bg-[var(--bd-surface-elevated)] font-display text-3xl font-medium text-[var(--bd-text-primary)]">
                  {showAvatarImage ? (
                    <img
                      src={activePhoto as string}
                      alt={activeName || 'Your profile picture'}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : activeName ? (
                    <span className="tracking-tight">
                      {getInitials(activeName)}
                    </span>
                  ) : (
                    <User
                      className="h-10 w-10 text-[var(--bd-text-muted)] opacity-75"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
                  Personal Journal
                </p>
                <h2 className="font-display mt-1 text-2xl font-medium leading-tight text-[var(--bd-text-primary)] break-words sm:text-3xl">
                  {profile.name.trim() || 'Add your name'}
                </h2>

                {profile.birthday && savedMeta ? (
                  <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-[var(--bd-text-secondary)] sm:justify-start">
                    <span className="font-medium text-[var(--bd-text-primary)]">
                      {formatFullBirthDate(profile.birthday)}
                    </span>
                    {savedMeta.zodiac && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {savedMeta.zodiac.symbol} {savedMeta.zodiac.name}
                        </span>
                      </>
                    )}
                  </p>
                ) : (
                  <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)]">
                    Make this corner of BUD-DAY feel like yours.
                  </p>
                )}
              </div>
            </div>
          </PaperSurface>

          {/* Personal Birthday Countdown Card */}
          <PaperSurface variant="dotgrid" className="p-6 sm:p-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--bd-text-muted)]">
              <Cake className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
              <span>Your BUD-DAY</span>
            </div>

            {profile.birthday && savedMeta ? (
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="font-display text-3xl font-medium leading-none text-[var(--bd-text-primary)] tabular-nums sm:text-4xl">
                    {savedMeta.isToday
                      ? 'Today is your day!'
                      : `${savedMeta.daysRemaining} ${
                          savedMeta.daysRemaining === 1 ? 'day' : 'days'
                        }`}
                  </div>
                  <p className="mt-2 text-sm text-[var(--bd-text-secondary)]">
                    {savedMeta.isToday
                      ? 'Wishing you a calm, joyful birthday.'
                      : 'Until your next special day'}
                    {savedMeta.ageTurning !== null && (
                      <>
                        {' · '}
                        {savedMeta.isToday
                          ? `Turning ${savedMeta.ageTurning}`
                          : `Turning ${savedMeta.ageTurning}`}
                      </>
                    )}
                  </p>
                  {isSavedFeb29 && (
                    <p className="mt-2 text-xs text-[var(--bd-text-muted)]">
                      {currentYearIsLeap
                        ? 'Leap year! Observed on February 29 this year.'
                        : 'Leap-year birthday — counted on February 28 in non-leap years.'}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startEditing(true)}
                  className="press-tactile inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
                >
                  Change date
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="font-display text-xl font-medium leading-snug text-[var(--bd-text-primary)]">
                  Your BUD-DAY deserves a place here too.
                </p>
                <p className="text-sm text-[var(--bd-text-secondary)]">
                  Add your date of birth to see your live personal countdown here
                  and on the home page.
                </p>
                <button
                  type="button"
                  onClick={() => startEditing(true)}
                  className="press-tactile inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[var(--bd-btn-bg)] px-5 text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
                >
                  <Cake className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Add My Birthday</span>
                </button>
              </div>
            )}
          </PaperSurface>

          <p className="px-1 text-xs leading-relaxed text-[var(--bd-text-muted)]">
            Your profile is kept strictly separate from your friend list and is
            never counted toward friend milestones. Everything stays saved on
            this device.
          </p>
        </div>
      ) : (
        /* Clean Edit Profile Form */
        <PaperSurface
          variant="parchment"
          silhouette="primary"
          className="relative p-5 sm:p-7"
        >
          <WashiTape className="absolute -top-2 left-8 -rotate-[1.4deg]" />

          <h2 className="font-display text-2xl font-medium text-[var(--bd-text-primary)]">
            Edit Profile
          </h2>
          <p className="mt-1 text-xs text-[var(--bd-text-secondary)]">
            Every field is optional—add whatever feels right for you.
          </p>

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            {/* Profile Picture Uploader */}
            <div className="flex flex-wrap items-center gap-4 border-b border-[var(--bd-border-subtle)] pb-6">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] font-display text-2xl font-medium text-[var(--bd-text-primary)] flex items-center justify-center shadow-[var(--bd-shadow-sm)]">
                {showAvatarImage ? (
                  <img
                    src={draftPhoto as string}
                    alt="Profile preview"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : activeName ? (
                  <span>{getInitials(activeName)}</span>
                ) : (
                  <User
                    className="h-8 w-8 text-[var(--bd-text-muted)] opacity-75"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--bd-text-primary)]">
                  Profile picture{' '}
                  <span className="font-normal text-[var(--bd-text-muted)]">
                    (optional)
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    id="budday-user-photo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="sr-only"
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
                        : draftPhoto
                          ? 'Replace photo'
                          : 'Upload photo'}
                    </span>
                  </button>

                  {draftPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftPhoto(null);
                        setPhotoError(null);
                      }}
                      className="press-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] px-3 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--bd-text-muted)]">
                  JPG, PNG, or WebP up to 8 MB. Stored locally on this device.
                </p>
                {photoError && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400"
                  >
                    {photoError}
                  </p>
                )}
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label
                htmlFor="budday-profile-name"
                className="block text-sm font-medium text-[var(--bd-text-primary)]"
              >
                Full name{' '}
                <span className="font-normal text-[var(--bd-text-muted)]">
                  (optional)
                </span>
              </label>
              <input
                id="budday-profile-name"
                type="text"
                maxLength={MAX_NAME_LENGTH}
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="How should BUD-DAY greet you?"
                className={inputClass}
              />
            </div>

            {/* Date of Birth */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="budday-profile-birthday"
                  className="block text-sm font-medium text-[var(--bd-text-primary)]"
                >
                  Date of birth{' '}
                  <span className="font-normal text-[var(--bd-text-muted)]">
                    (optional)
                  </span>
                </label>
                {draftDate && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDate('');
                      if (formError) setFormError(null);
                    }}
                    className="text-xs font-medium text-[var(--bd-text-muted)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    Clear date
                  </button>
                )}
              </div>
              <input
                ref={birthdayInputRef}
                id="budday-profile-birthday"
                type="date"
                max={todayIso}
                value={draftDate}
                onChange={(e) => {
                  setDraftDate(e.target.value);
                  if (formError) setFormError(null);
                }}
                className={inputClass}
              />
              {draftMeta && (
                <p className="mt-2 text-xs text-[var(--bd-text-secondary)] tabular-nums">
                  {draftMeta.isToday
                    ? 'Happy birthday today!'
                    : `${draftMeta.daysRemaining} ${
                        draftMeta.daysRemaining === 1 ? 'day' : 'days'
                      } until your next birthday`}
                  {draftMeta.zodiac
                    ? ` · ${draftMeta.zodiac.symbol} ${draftMeta.zodiac.name}`
                    : ''}
                  {isDraftFeb29
                    ? ' · Observed Feb 28 in non-leap years'
                    : ''}
                </p>
              )}
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-[9px] border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-400"
              >
                {formError}
              </p>
            )}

            {/* Inline unsaved-changes confirmation */}
            {confirmDiscard && (
              <div
                role="alert"
                className="animate-unveil flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 py-3 text-xs text-[var(--bd-text-primary)]"
              >
                <span>You have unsaved changes. Discard them?</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(false)}
                    className="press-tactile min-h-[34px] rounded-[7px] px-2.5 font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
                  >
                    Keep editing
                  </button>
                  <button
                    type="button"
                    onClick={resetAndCloseEdit}
                    className="press-tactile min-h-[34px] rounded-[7px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-parchment)] px-3 font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-selected)] cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}

            {/* Save / Cancel Controls */}
            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="press-tactile inline-flex min-h-[46px] items-center justify-center rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-5 text-sm font-medium text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isReadingPhoto}
                className="press-tactile inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] bg-[var(--bd-btn-bg)] px-6 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </PaperSurface>
      )}
    </section>
  );
}
