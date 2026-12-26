import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import { SectionPlaceholder } from '@/src/components/SectionPlaceholder';
import type { FriendRecord, SavedPhrase, WishingTone } from '@/src/types';
import { computeBirthdayMeta } from '@/src/utils/birthday';
import {
  MESSAGE_STRUCTURE_STEPS,
  WISHING_TONES,
  buildWishingInspiration,
  refineUserDraft,
} from '@/src/utils/wishingCorner';

interface WishingCornerViewProps {
  friend: FriendRecord | null;
  savedPhrases: SavedPhrase[];
  onSavePhrase: (text: string, toneLabel: string) => void;
  onDeletePhrase: (id: string) => void;
  onBack: () => void;
}

export function WishingCornerView({
  friend,
  savedPhrases,
  onSavePhrase,
  onDeletePhrase,
  onBack,
}: WishingCornerViewProps) {
  const [selectedTones, setSelectedTones] = useState<WishingTone[]>([
    'heartfelt',
  ]);
  const [seed, setSeed] = useState(0);
  const [userDraft, setUserDraft] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const inspiration = useMemo(() => {
    if (!friend) return null;
    return buildWishingInspiration(friend, selectedTones, seed);
  }, [friend, selectedTones, seed]);

  const draftTips = useMemo(
    () => refineUserDraft(userDraft, selectedTones),
    [userDraft, selectedTones]
  );

  if (!friend || !inspiration) {
    return (
      <SectionPlaceholder
        title="The Wishing Corner"
        plannedFor="Choose a person first"
        summary="Open any person’s profile to gather thoughtful starting lines and prompts for their birthday note."
        onBack={onBack}
      />
    );
  }

  const meta = computeBirthdayMeta(friend.birthday);
  const details = friend.personalDetails ?? {};
  const contextChips = [
    friend.relationship,
    details.hobbiesText?.trim(),
    details.favoriteFood?.trim(),
    details.favoriteColor?.trim(),
    ...friend.tags.slice(0, 3),
  ].filter((item): item is string => Boolean(item));

  const toggleTone = (toneId: WishingTone) => {
    setSelectedTones((prev) => {
      if (prev.includes(toneId)) {
        return prev.length > 1 ? prev.filter((t) => t !== toneId) : prev;
      }
      return [...prev, toneId];
    });
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const isPhraseSaved = (text: string) =>
    savedPhrases.some((p) => p.text === text);

  return (
    <section className="animate-unveil mx-auto w-full max-w-3xl px-4 pb-28 pt-3 sm:px-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to profile</span>
        </button>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>New inspiration</span>
        </button>
      </div>

      {/* Intro header */}
      <PaperSurface variant="parchment" silhouette="primary" className="p-5 sm:p-7">
        <p className="font-hand text-xl leading-none text-[var(--bd-accent-strong)]">
          a quiet writing corner
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-4xl">
          The Wishing Corner
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
          Sometimes you know what you feel, but finding the right words is
          difficult. Let’s find a starting point.
        </p>

        <div className="mt-4 border-t border-[var(--bd-border-subtle)] pt-3.5 text-sm text-[var(--bd-text-primary)]">
          <span className="font-semibold">{friend.name}</span>
          <span className="text-[var(--bd-text-secondary)]">
            {friend.relationship ? ` · ${friend.relationship}` : ''} ·{' '}
            {meta.isApproximate ? `Approx. ${meta.formattedDate}` : meta.formattedDate}
          </span>
          {contextChips.length > 0 && (
            <p className="mt-1 text-xs text-[var(--bd-text-muted)]">
              Drawing gently from saved details: {contextChips.join(' · ')}
            </p>
          )}
        </div>
      </PaperSurface>

      {/* Tone Picker */}
      <div className="mt-5">
        <h2 className="mb-2.5 text-xs font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
          Choose one or more tones
        </h2>
        <div className="flex flex-wrap gap-2">
          {WISHING_TONES.map((tone) => {
            const active = selectedTones.includes(tone.id);
            return (
              <button
                key={tone.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTone(tone.id)}
                className={`press-tactile min-h-[40px] rounded-[9px] border px-3.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                    : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                }`}
              >
                {tone.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {/* 1. Opening ideas */}
        <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
          <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Opening ideas
          </h2>
          <ul className="mt-3 space-y-2">
            {inspiration.openings.map((line, i) => {
              const key = `open-${i}`;
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-3 border-b border-[var(--bd-border-subtle)] pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="text-[15px] text-[var(--bd-text-primary)]">
                    “{line}”
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(line, key)}
                    aria-label={`Copy opening: ${line}`}
                    className="press-tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    {copiedKey === key ? (
                      <Check className="h-4 w-4 text-[var(--bd-accent-strong)]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </PaperSurface>

        {/* 2. Useful phrases */}
        <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
          <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Useful phrases
          </h2>
          <p className="mt-0.5 text-xs text-[var(--bd-text-muted)]">
            Individual fragments you can adapt in your own way.
          </p>
          <ul className="mt-3 space-y-2.5">
            {inspiration.phrases.map((item, i) => {
              const key = `phr-${i}`;
              const saved = isPhraseSaved(item.text);
              return (
                <li
                  key={key}
                  className="flex items-start justify-between gap-3 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] leading-snug text-[var(--bd-text-primary)]">
                      “{item.text}”
                    </p>
                    <span className="mt-0.5 block text-[11px] text-[var(--bd-text-muted)]">
                      {item.toneLabel}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.text, key)}
                      aria-label={`Copy phrase: ${item.text}`}
                      className="press-tactile flex h-9 w-9 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                    >
                      {copiedKey === key ? (
                        <Check className="h-4 w-4 text-[var(--bd-accent-strong)]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        !saved && onSavePhrase(item.text, item.toneLabel)
                      }
                      aria-label={saved ? 'Phrase saved' : `Save phrase: ${item.text}`}
                      className={`press-tactile flex h-9 w-9 items-center justify-center rounded-[7px] cursor-pointer ${
                        saved
                          ? 'text-[var(--bd-accent-strong)]'
                          : 'text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)]'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={saved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </PaperSurface>

        {/* 3. Personalisation prompts & 4. Message structure */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <PaperSurface variant="scrap" className="p-5">
            <h2 className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
              Prompts to think about
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--bd-text-primary)]">
              {inspiration.prompts.map((prompt) => (
                <li key={prompt} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--bd-accent-strong)]"
                  />
                  <span>{prompt}</span>
                </li>
              ))}
            </ul>
          </PaperSurface>

          <PaperSurface variant="parchment" className="p-5">
            <h2 className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
              A simple structure
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--bd-text-primary)]">
              {MESSAGE_STRUCTURE_STEPS.map((stepText, idx) => (
                <li key={stepText} className="flex items-start gap-2.5">
                  <span className="font-display text-base font-medium text-[var(--bd-accent-strong)] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>
          </PaperSurface>
        </div>

        {/* 5. Tone refinement for the USER'S OWN sentence */}
        <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
          <label
            htmlFor="bd-wishing-draft"
            className="font-display block text-xl font-medium text-[var(--bd-text-primary)]"
          >
            Refine your own line
          </label>
          <p className="mt-0.5 text-xs text-[var(--bd-text-muted)]">
            Write a sentence in your voice and get gentle pointers—we won’t
            overwrite your words.
          </p>
          <textarea
            id="bd-wishing-draft"
            rows={3}
            value={userDraft}
            onChange={(e) => setUserDraft(e.target.value)}
            placeholder="Start typing a line you’re thinking of sending…"
            className="mt-3 w-full resize-none rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3.5 py-2.5 text-[15px] leading-relaxed text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm"
          />

          {draftTips.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-[var(--bd-border-subtle)] pt-3 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
              {draftTips.map((tip) => (
                <li key={tip}>• {tip}</li>
              ))}
            </ul>
          )}
        </PaperSurface>

        {/* Privately saved phrases */}
        {savedPhrases.length > 0 && (
          <PaperSurface variant="scrap" className="p-5">
            <h2 className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
              Saved phrases
            </h2>
            <p className="mt-0.5 text-xs text-[var(--bd-text-muted)]">
              Kept privately for inspiration—never saved as a fact about this person.
            </p>
            <ul className="mt-3 space-y-2">
              {savedPhrases.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-3 py-2 text-sm text-[var(--bd-text-primary)]"
                >
                  <span className="min-w-0 flex-1">“{item.text}”</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.text, `sv-${item.id}`)}
                      aria-label={`Copy saved phrase: ${item.text}`}
                      className="press-tactile flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
                    >
                      {copiedKey === `sv-${item.id}` ? (
                        <Check className="h-3.5 w-3.5 text-[var(--bd-accent-strong)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePhrase(item.id)}
                      aria-label="Remove saved phrase"
                      className="press-tactile flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </PaperSurface>
        )}

        {/* Mandatory Human Connection Reminder */}
        <p className="px-2 pt-2 text-center font-hand text-xl leading-snug text-[var(--bd-text-secondary)]">
          AI can help you find the words. But only you know the person behind
          them. Make the final message yours.
        </p>
      </div>
    </section>
  );
}
