import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { FriendRecord } from '@/src/types';
import { findPotentialDuplicates } from '@/src/utils/duplicates';
import { extractAvailableTags } from '@/src/utils/search';
import {
  type BirthdayDraft,
  FriendFormBirthdayStep,
  buildBirthdayFromDraft,
} from './FriendFormBirthdayStep';
import {
  type FriendDetailsDraft,
  FriendFormDetailsStep,
} from './FriendFormDetailsStep';

interface FriendFormViewProps {
  existingFriends: FriendRecord[];
  editingFriend?: FriendRecord | null;
  defaultReminderDays?: number[];
  onSaveNew: (
    data: Omit<FriendRecord, 'id' | 'createdAt' | 'updatedAt'>
  ) => FriendRecord;
  onSaveEdit: (
    id: string,
    patch: Partial<Omit<FriendRecord, 'id' | 'createdAt'>>
  ) => void;
  onReviewDuplicate: (friendId: string) => void;
  onCancel: () => void;
}

const KNOWN_RELATIONSHIPS = new Set([
  'Friend',
  'Best Friend',
  'Family',
  'Cousin',
  'Classmate',
  'Colleague',
  'Teacher',
]);

function createInitialBirthdayDraft(friend?: FriendRecord | null): BirthdayDraft {
  const today = new Date();
  const currentYear = today.getFullYear();

  if (!friend) {
    return {
      mode: null,
      exactMonth: today.getMonth() + 1,
      exactDay: today.getDate(),
      exactYear: String(currentYear),
      includeYear: true,
      approxKind: 'around_month',
      approxMonth: today.getMonth() + 1,
      approxDay: today.getDate(),
      rangeStartMonth: today.getMonth() + 1,
      rangeStartDay: 1,
      rangeEndMonth: today.getMonth() + 1,
      rangeEndDay: 15,
    };
  }

  if (friend.birthday.type === 'exact') {
    const hasYear = typeof friend.birthday.year === 'number';
    return {
      mode: 'exact',
      exactMonth: friend.birthday.month,
      exactDay: friend.birthday.day,
      exactYear: hasYear ? String(friend.birthday.year) : String(currentYear),
      includeYear: hasYear,
      approxKind: 'around_month',
      approxMonth: friend.birthday.month,
      approxDay: friend.birthday.day,
      rangeStartMonth: friend.birthday.month,
      rangeStartDay: 1,
      rangeEndMonth: friend.birthday.month,
      rangeEndDay: 15,
    };
  }

  const b = friend.birthday;
  return {
    mode: 'approximate',
    exactMonth: b.month,
    exactDay: b.day ?? 1,
    exactYear: String(currentYear),
    includeYear: false,
    approxKind: b.kind,
    approxMonth: b.month,
    approxDay: b.day ?? 15,
    rangeStartMonth: b.startMonth ?? b.month,
    rangeStartDay: b.startDay ?? 1,
    rangeEndMonth: b.endMonth ?? b.month,
    rangeEndDay: b.endDay ?? 15,
  };
}

function createInitialDetailsDraft(
  friend?: FriendRecord | null
): FriendDetailsDraft {
  if (!friend) {
    return {
      relationshipChoice: '',
      customRelationship: '',
      age: '',
      whatsapp: '',
      shoeSize: '',
      shirtSize: '',
      favoriteColor: '',
      favoriteFood: '',
      hobbiesText: '',
      otherPreferences: '',
      tags: [],
      notes: '',
      photoDataUrl: null,
    };
  }

  const rel = friend.relationship ?? '';
  const isPreset = !rel || KNOWN_RELATIONSHIPS.has(rel);
  const d = friend.personalDetails ?? {};
  const hobbiesFromLegacy =
    d.hobbiesText ?? (Array.isArray(d.hobbies) ? d.hobbies.join(', ') : '');

  return {
    relationshipChoice: isPreset ? rel : 'Other',
    customRelationship: isPreset ? '' : rel,
    age: d.age ?? '',
    whatsapp: d.whatsapp ?? d.phone ?? '',
    shoeSize: d.shoeSize ?? '',
    shirtSize: d.shirtSize ?? '',
    favoriteColor: d.favoriteColor ?? '',
    favoriteFood: d.favoriteFood ?? '',
    hobbiesText: hobbiesFromLegacy,
    otherPreferences: d.otherPreferences ?? '',
    tags: [...friend.tags],
    notes: friend.notes ?? '',
    photoDataUrl: friend.photoDataUrl ?? null,
  };
}

export function FriendFormView({
  existingFriends,
  editingFriend,
  defaultReminderDays,
  onSaveNew,
  onSaveEdit,
  onReviewDuplicate,
  onCancel,
}: FriendFormViewProps) {
  const isEditing = Boolean(editingFriend);
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(editingFriend?.name ?? '');
  const [birthdayDraft, setBirthdayDraft] = useState<BirthdayDraft>(() =>
    createInitialBirthdayDraft(editingFriend)
  );
  const [detailsDraft, setDetailsDraft] = useState<FriendDetailsDraft>(() =>
    createInitialDetailsDraft(editingFriend)
  );
  const [step1Error, setStep1Error] = useState<string | null>(null);

  const existingTags = useMemo(
    () => extractAvailableTags(existingFriends),
    [existingFriends]
  );

  const builtBirthday = useMemo(
    () => buildBirthdayFromDraft(birthdayDraft),
    [birthdayDraft]
  );

  const duplicateMatches = useMemo(() => {
    if (!builtBirthday || !name.trim()) return [];
    return findPotentialDuplicates(
      existingFriends,
      name,
      builtBirthday,
      editingFriend?.id
    );
  }, [existingFriends, name, builtBirthday, editingFriend?.id]);

  const handleContinue = () => {
    if (!name.trim()) {
      setStep1Error('Please add a name so you know who this page is for.');
      return;
    }
    if (!birthdayDraft.mode) {
      setStep1Error(
        'Choose whether you know the exact date or a rough date to continue.'
      );
      return;
    }
    if (!builtBirthday) {
      setStep1Error(
        'That date doesn’t look right. Please check the month, day, and year.'
      );
      return;
    }
    setStep1Error(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSave = () => {
    if (!name.trim() || !builtBirthday) {
      setStep(1);
      return;
    }

    const finalRelationship =
      detailsDraft.relationshipChoice === 'Other'
        ? detailsDraft.customRelationship.trim() || undefined
        : detailsDraft.relationshipChoice || undefined;

    const personalDetails = {
      ...(editingFriend?.personalDetails ?? {}),
      age: detailsDraft.age.trim() || undefined,
      whatsapp: detailsDraft.whatsapp.trim() || undefined,
      shoeSize: detailsDraft.shoeSize.trim() || undefined,
      shirtSize: detailsDraft.shirtSize.trim() || undefined,
      favoriteColor: detailsDraft.favoriteColor.trim() || undefined,
      favoriteFood: detailsDraft.favoriteFood.trim() || undefined,
      hobbiesText: detailsDraft.hobbiesText.trim() || undefined,
      otherPreferences: detailsDraft.otherPreferences.trim() || undefined,
    };

    const payload = {
      name: name.trim(),
      birthday: builtBirthday,
      relationship: finalRelationship,
      photoDataUrl: detailsDraft.photoDataUrl,
      tags: detailsDraft.tags,
      personalDetails,
      notes: detailsDraft.notes.trim(),
      giftIdeas: editingFriend?.giftIdeas ?? [],
      preparationChecklist: editingFriend?.preparationChecklist ?? [],
      reminder: editingFriend?.reminder ?? {
        enabled: true,
        hasCustomOverride: false,
        daysBefore:
          defaultReminderDays && defaultReminderDays.length > 0
            ? [...defaultReminderDays]
            : [7, 3, 1, 0],
      },
      archivedAt: editingFriend?.archivedAt ?? null,
      deletedAt: editingFriend?.deletedAt ?? null,
    };

    if (editingFriend) {
      onSaveEdit(editingFriend.id, payload);
    } else {
      onSaveNew(payload);
    }
  };

  return (
    <section className="animate-unveil mx-auto w-full max-w-2xl px-4 pb-28 pt-3 sm:px-6">
      {/* Compact back & subtle progress indicator */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={step === 2 ? () => setStep(1) : onCancel}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>
            {step === 2 ? 'Birthday details' : isEditing ? 'Cancel edit' : 'Back to home'}
          </span>
        </button>

        <div className="flex items-center gap-2.5" aria-live="polite">
          <span className="text-xs font-medium text-[var(--bd-text-muted)] tabular-nums whitespace-nowrap">
            Step {step} of 2
          </span>
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-6 rounded-full bg-[var(--bd-accent-strong)]" />
            <span
              className={`h-1.5 w-6 rounded-full transition-colors ${
                step === 2
                  ? 'bg-[var(--bd-accent-strong)]'
                  : 'bg-[var(--bd-border-strong)] opacity-50'
              }`}
            />
          </div>
        </div>
      </div>

      {step === 1 ? (
        <FriendFormBirthdayStep
          name={name}
          onNameChange={(val) => {
            setName(val);
            if (step1Error) setStep1Error(null);
          }}
          draft={birthdayDraft}
          onDraftChange={(patch) => {
            setBirthdayDraft((prev) => ({ ...prev, ...patch }));
            if (step1Error) setStep1Error(null);
          }}
          errorMessage={step1Error}
          onContinue={handleContinue}
          onCancel={onCancel}
        />
      ) : (
        <FriendFormDetailsStep
          name={name}
          isEditing={isEditing}
          draft={detailsDraft}
          existingTags={existingTags}
          duplicateMatches={duplicateMatches}
          onDraftChange={(patch) =>
            setDetailsDraft((prev) => ({ ...prev, ...patch }))
          }
          onReviewDuplicate={onReviewDuplicate}
          onBack={() => {
            setStep(1);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onSave={handleSave}
        />
      )}
    </section>
  );
}
