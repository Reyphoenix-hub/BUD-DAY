import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  FileText,
  HardDrive,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { BudDayDatabase, FriendRecord } from '@/src/types';
import {
  analyzeFriendConflicts,
  buildFriendsFromTextImport,
  buildPreviewSummary,
  mergeDatabaseWithBackup,
  parseBirthdayTextImport,
  replaceDatabaseWithBackup,
  serializeBackup,
  validateAndParseBackupJson,
  type BackupPreviewSummary,
  type ConflictResolution,
  type TextImportEntry,
} from '@/src/utils/backup';
import { MONTH_NAMES } from '@/src/utils/birthday';

interface DataBackupViewProps {
  database: BudDayDatabase;
  onReplaceDatabase: (next: BudDayDatabase, message: string) => void;
  onAddImportedFriends: (friends: FriendRecord[]) => void;
  onClearAllData: () => void;
  onBack: () => void;
}

type ImportMode = 'merge' | 'replace';

export function DataBackupView({
  database,
  onReplaceDatabase,
  onAddImportedFriends,
  onClearAllData,
  onBack,
}: DataBackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textFileInputRef = useRef<HTMLInputElement>(null);

  // Export state
  const [exportStatus, setExportStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // JSON Import staged state
  const [importError, setImportError] = useState<{
    error: string;
    issues: string[];
  } | null>(null);
  const [stagedBackup, setStagedBackup] = useState<{
    data: BudDayDatabase;
    preview: BackupPreviewSummary;
  } | null>(null);
  const [importMode, setImportMode] = useState<ImportMode>('merge');
  const [resolutions, setResolutions] = useState<Record<string, ConflictResolution>>({});
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  // Text-based birthday import state
  const [textInput, setTextInput] = useState('');
  const [textEntries, setTextEntries] = useState<TextImportEntry[]>([]);
  const [textFeedback, setTextFeedback] = useState<string | null>(null);

  // Two-step Clear All Data confirmation
  const [clearStep, setClearStep] = useState<0 | 1 | 2>(0);

  const liveSummary = useMemo(() => buildPreviewSummary(database), [database]);

  const conflicts = useMemo(() => {
    if (!stagedBackup) return [];
    return analyzeFriendConflicts(database.friends, stagedBackup.data.friends)
      .conflicts;
  }, [stagedBackup, database.friends]);

  // ---------- Export ----------
  const handleExport = () => {
    setExportStatus(null);
    try {
      const { json, filename, summary } = serializeBackup(database);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setExportStatus({
        ok: true,
        message: `Backup downloaded as ${filename} (${summary.activeFriendCount} active, ${summary.archivedFriendCount} in BUD-STASH, ${summary.totalGiftCount} gifts, ${summary.scratchpadNoteCount} notes).`,
      });
    } catch {
      setExportStatus({
        ok: false,
        message:
          'Could not create the backup file. Please try again in a standard browser tab.',
      });
    }
  };

  // ---------- JSON Import ----------
  const handleJsonFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(null);
    setStagedBackup(null);
    setResolutions({});
    setImportMode('merge');
    setConfirmReplaceOpen(false);

    try {
      const text = await file.text();
      const result = validateAndParseBackupJson(text);
      if (!result.ok) {
        setImportError({ error: result.error, issues: result.issues });
        return;
      }
      setStagedBackup({ data: result.data, preview: result.preview });
    } catch {
      setImportError({
        error: 'Could not read the selected file.',
        issues: ['Please select a valid .json backup file.'],
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyMerge = () => {
    if (!stagedBackup) return;
    const merged = mergeDatabaseWithBackup(
      database,
      stagedBackup.data,
      resolutions,
      true
    );
    const mergedSummary = buildPreviewSummary(merged);
    onReplaceDatabase(
      merged,
      `Backup merged (${mergedSummary.activeFriendCount} active people, ${mergedSummary.totalGiftCount} gifts).`
    );
    setStagedBackup(null);
    setResolutions({});
    setImportSuccess(
      `Merged successfully. You now have ${mergedSummary.activeFriendCount} active people and ${mergedSummary.archivedFriendCount} kept in BUD-STASH.`
    );
  };

  const handleApplyReplace = () => {
    if (!stagedBackup) return;
    const replaced = replaceDatabaseWithBackup(stagedBackup.data);
    const summary = buildPreviewSummary(replaced);
    onReplaceDatabase(
      replaced,
      `Backup restored (${summary.activeFriendCount} active people).`
    );
    setConfirmReplaceOpen(false);
    setStagedBackup(null);
    setResolutions({});
    setImportSuccess(
      `Data replaced from backup (${summary.activeFriendCount} active people, ${summary.archivedFriendCount} in BUD-STASH, ${summary.totalGiftCount} gifts).`
    );
  };

  // ---------- Text-based Birthday Import ----------
  const handleParseText = () => {
    setTextFeedback(null);
    if (!textInput.trim()) return;
    setTextEntries(parseBirthdayTextImport(textInput, database.friends));
  };

  const handleTextFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setTextInput(content);
      setTextEntries(parseBirthdayTextImport(content, database.friends));
      setTextFeedback(null);
    } catch {
      setTextFeedback('Could not read that text file.');
    } finally {
      if (textFileInputRef.current) textFileInputRef.current.value = '';
    }
  };

  const updateTextEntry = (id: string, patch: Partial<TextImportEntry>) => {
    setTextEntries((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch };
        const valid =
          next.name.trim().length > 0 &&
          next.month !== null &&
          next.month >= 1 &&
          next.month <= 12 &&
          next.day !== null &&
          next.day >= 1 &&
          next.day <= 31;
        return {
          ...next,
          status: valid ? 'valid' : 'ambiguous',
          issue: valid ? undefined : next.issue,
          include: valid ? (patch.include !== undefined ? patch.include : true) : false,
        };
      })
    );
  };

  const handleCommitTextImport = () => {
    const built = buildFriendsFromTextImport(
      textEntries,
      database.settings.defaultReminderDays
    );
    if (built.length === 0) return;
    onAddImportedFriends(built);
    setTextFeedback(
      `Imported ${built.length} ${built.length === 1 ? 'birthday' : 'birthdays'}.`
    );
    setTextEntries([]);
    setTextInput('');
  };

  const readyTextCount = textEntries.filter((e) => e.include && e.status === 'valid').length;

  return (
    <section className="animate-unveil mx-auto w-full max-w-3xl px-4 pb-28 pt-3 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="press-tactile mb-5 inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to home</span>
      </button>

      <header className="mb-6">
        <p className="font-hand text-2xl leading-none text-[var(--bd-accent-strong)]">
          protect your memories
        </p>
        <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-4xl">
          Data &amp; Backup
        </h1>
        <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)]">
          Export, restore, or import your BUD-DAY records safely right in your
          browser.
        </p>
      </header>

      <div className="space-y-6">
        {/* 1. EXPORT MY DATA */}
        <PaperSurface variant="parchment" className="p-5 sm:p-7">
          <h2 className="font-display text-xl font-medium uppercase tracking-[0.04em] text-[var(--bd-text-primary)]">
            Export My Data
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
            Downloads a portable JSON backup containing your profile, active
            friends, BUD-STASH archive, birthdays, personal details, notes, gift
            ideas, checklists, reminders, achievements, activity history, and
            preferences.
          </p>

          <button
            type="button"
            onClick={handleExport}
            className="press-tactile mt-4 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] bg-[var(--bd-btn-bg)] px-5 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Export My Data</span>
          </button>

          {exportStatus && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-3 rounded-[9px] border px-3.5 py-2.5 text-xs font-medium ${
                exportStatus.ok
                  ? 'border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-primary)]'
                  : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400'
              }`}
            >
              {exportStatus.message}
            </p>
          )}
        </PaperSurface>

        {/* 2. IMPORT DATA (JSON BACKUP & RESTORE) */}
        <PaperSurface variant="dotgrid" className="p-5 sm:p-7">
          <h2 className="font-display text-xl font-medium uppercase tracking-[0.04em] text-[var(--bd-text-primary)]">
            Import Data
          </h2>
          <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)]">
            Select a previously exported BUD-DAY JSON backup. Nothing changes
            until you preview the file and confirm.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleJsonFileSelected}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="press-tactile mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-5 text-sm font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Import Data</span>
          </button>

          {importError && (
            <div
              role="alert"
              className="mt-4 rounded-[10px] border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-700 dark:text-red-400"
            >
              <p className="font-semibold">{importError.error}</p>
              {importError.issues.map((issue) => (
                <p key={issue} className="mt-1">
                  · {issue}
                </p>
              ))}
            </div>
          )}

          {importSuccess && !stagedBackup && (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 inline-flex items-center gap-2 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 py-2.5 text-xs font-medium text-[var(--bd-text-primary)]"
            >
              <Check className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
              <span>{importSuccess}</span>
            </p>
          )}

          {/* Staged Import Preview & Mode Selection */}
          {stagedBackup && (
            <div className="animate-unveil mt-5 space-y-4 rounded-[12px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-parchment)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
                  Backup preview
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setStagedBackup(null);
                    setResolutions({});
                    setConfirmReplaceOpen(false);
                  }}
                  className="text-xs font-medium text-[var(--bd-text-muted)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-[var(--bd-text-muted)]">Active friends</dt>
                  <dd className="font-semibold text-[var(--bd-text-primary)] tabular-nums">
                    {stagedBackup.preview.activeFriendCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--bd-text-muted)]">In BUD-STASH</dt>
                  <dd className="font-semibold text-[var(--bd-text-primary)] tabular-nums">
                    {stagedBackup.preview.archivedFriendCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--bd-text-muted)]">Gift ideas</dt>
                  <dd className="font-semibold text-[var(--bd-text-primary)] tabular-nums">
                    {stagedBackup.preview.totalGiftCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--bd-text-muted)]">Scratchpad notes</dt>
                  <dd className="font-semibold text-[var(--bd-text-primary)] tabular-nums">
                    {stagedBackup.preview.scratchpadNoteCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--bd-text-muted)]">Checklist tasks</dt>
                  <dd className="font-semibold text-[var(--bd-text-primary)] tabular-nums">
                    {stagedBackup.preview.checklistTaskCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--bd-text-muted)]">Personal profile</dt>
                  <dd className="font-semibold text-[var(--bd-text-primary)]">
                    {stagedBackup.preview.hasProfileInfo ? 'Included' : 'Not set'}
                  </dd>
                </div>
              </dl>

              {stagedBackup.preview.exportedAt && (
                <p className="text-[11px] text-[var(--bd-text-muted)]">
                  Exported on{' '}
                  {new Date(stagedBackup.preview.exportedAt).toLocaleString()}
                </p>
              )}

              {stagedBackup.preview.warnings.length > 0 && (
                <div className="rounded-[8px] border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-[var(--bd-text-primary)]">
                  {stagedBackup.preview.warnings.map((w) => (
                    <p key={w}>· {w}</p>
                  ))}
                </div>
              )}

              {/* Import Mode Switcher (Merge is ALWAYS default) */}
              <div className="space-y-2 border-t border-[var(--bd-border-subtle)] pt-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="bd-import-mode"
                    checked={importMode === 'merge'}
                    onChange={() => {
                      setImportMode('merge');
                      setConfirmReplaceOpen(false);
                    }}
                    className="mt-1 accent-[var(--bd-accent-strong)]"
                  />
                  <span className="text-xs">
                    <strong className="block text-[var(--bd-text-primary)]">
                      Merge with existing data (recommended)
                    </strong>
                    <span className="text-[var(--bd-text-secondary)]">
                      Adds new records and lets you resolve any duplicate people
                      without silently overwriting your information.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="bd-import-mode"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="mt-1 accent-red-600"
                  />
                  <span className="text-xs">
                    <strong className="block text-red-700 dark:text-red-400">
                      Replace existing data (destructive)
                    </strong>
                    <span className="text-[var(--bd-text-secondary)]">
                      Replaces all current BUD-DAY data with this backup after
                      confirmation.
                    </span>
                  </span>
                </label>
              </div>

              {/* Conflict Resolution List for Merge Mode */}
              {importMode === 'merge' && conflicts.length > 0 && (
                <div className="space-y-2.5 border-t border-[var(--bd-border-subtle)] pt-3">
                  <p className="text-xs font-semibold text-[var(--bd-text-primary)]">
                    Resolve {conflicts.length}{' '}
                    {conflicts.length === 1 ? 'possible duplicate' : 'possible duplicates'}:
                  </p>
                  {conflicts.map((conflict) => {
                    const selected =
                      resolutions[conflict.importedId] ?? 'keep_existing';
                    return (
                      <div
                        key={conflict.importedId}
                        className="rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] p-3 text-xs"
                      >
                        <p className="font-semibold text-[var(--bd-text-primary)]">
                          {conflict.imported.name}
                        </p>
                        <p className="mt-0.5 text-[var(--bd-text-muted)]">
                          {conflict.reason}
                        </p>
                        <select
                          aria-label={`Conflict resolution for ${conflict.imported.name}`}
                          value={selected}
                          onChange={(e) =>
                            setResolutions((prev) => ({
                              ...prev,
                              [conflict.importedId]: e.target
                                .value as ConflictResolution,
                            }))
                          }
                          className="mt-2 min-h-[38px] w-full rounded-[8px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2.5 text-xs text-[var(--bd-text-primary)]"
                        >
                          <option value="keep_existing">
                            Keep existing record
                          </option>
                          <option value="use_imported">
                            Replace with imported record
                          </option>
                          <option value="keep_both">
                            Keep both as separate people
                          </option>
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}

              {importMode === 'merge' ? (
                <button
                  type="button"
                  onClick={handleApplyMerge}
                  className="press-tactile inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[var(--bd-btn-bg)] px-5 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--bd-btn-text)] cursor-pointer"
                >
                  Confirm Merge
                </button>
              ) : !confirmReplaceOpen ? (
                <button
                  type="button"
                  onClick={() => setConfirmReplaceOpen(true)}
                  className="press-tactile inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-red-700 px-5 text-xs font-semibold uppercase tracking-[0.04em] text-white cursor-pointer"
                >
                  Continue to Replace Data
                </button>
              ) : (
                <div className="space-y-3 rounded-[9px] border border-red-500/35 bg-red-500/10 p-3.5 text-xs">
                  <p className="font-semibold text-red-700 dark:text-red-400">
                    Are you sure? Your current BUD-DAY data will be completely
                    replaced by this backup.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReplaceOpen(false)}
                      className="min-h-[38px] rounded-[8px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 font-medium text-[var(--bd-text-primary)] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyReplace}
                      className="min-h-[38px] rounded-[8px] bg-red-700 px-4 font-semibold text-white cursor-pointer"
                    >
                      Yes, Replace All Data
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Text-based Birthday Import */}
          <div className="mt-6 border-t border-[var(--bd-border-subtle)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--bd-text-primary)]">
                <FileText className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
                <span>Quick text birthday import</span>
              </h3>
              <input
                ref={textFileInputRef}
                type="file"
                accept=".txt,text/plain"
                onChange={handleTextFileUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => textFileInputRef.current?.click()}
                className="text-xs font-semibold text-[var(--bd-accent-strong)] hover:underline cursor-pointer"
              >
                Upload .txt file
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--bd-text-secondary)]">
              One person per line, e.g. <em>Rahul — 14 March</em> or{' '}
              <em>Ananya - 22 August</em>. Missing years are never invented.
            </p>
            <textarea
              rows={3}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={'Rahul — 14 March\nAnanya — 22 August\nAarav — 5 December'}
              aria-label="Paste birthday lines"
              className="mt-2.5 w-full resize-none rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3.5 py-2.5 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleParseText}
              disabled={!textInput.trim()}
              className="press-tactile mt-2.5 inline-flex min-h-[40px] items-center rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-50 cursor-pointer"
            >
              Preview Entries
            </button>

            {textFeedback && (
              <p className="mt-2.5 text-xs font-medium text-[var(--bd-text-primary)]">
                {textFeedback}
              </p>
            )}

            {textEntries.length > 0 && (
              <div className="mt-4 space-y-2.5">
                {textEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded-[9px] border p-3 text-xs ${
                      entry.status === 'ambiguous'
                        ? 'border-amber-500/45 bg-amber-500/10'
                        : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 font-medium text-[var(--bd-text-primary)]">
                        <input
                          type="checkbox"
                          checked={entry.include}
                          disabled={entry.status !== 'valid'}
                          onChange={(e) =>
                            updateTextEntry(entry.id, { include: e.target.checked })
                          }
                          className="accent-[var(--bd-accent-strong)]"
                        />
                        <span>{entry.name || 'Unnamed entry'}</span>
                      </label>
                      {entry.possibleDuplicateName && (
                        <span className="text-[11px] text-amber-700 dark:text-amber-300">
                          Similar name already exists
                        </span>
                      )}
                    </div>

                    {entry.issue && (
                      <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
                        {entry.issue}
                      </p>
                    )}

                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <input
                        type="text"
                        value={entry.name}
                        onChange={(e) =>
                          updateTextEntry(entry.id, { name: e.target.value })
                        }
                        placeholder="Name"
                        aria-label="Entry name"
                        className="min-h-[34px] rounded-[7px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2 text-xs text-[var(--bd-text-primary)]"
                      />
                      <select
                        value={entry.month ?? ''}
                        onChange={(e) =>
                          updateTextEntry(entry.id, {
                            month: e.target.value
                              ? Number.parseInt(e.target.value, 10)
                              : null,
                          })
                        }
                        aria-label="Birth month"
                        className="min-h-[34px] rounded-[7px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2 text-xs text-[var(--bd-text-primary)]"
                      >
                        <option value="">Month</option>
                        {MONTH_NAMES.map((m, i) => (
                          <option key={m} value={i + 1}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={entry.day ?? ''}
                        onChange={(e) =>
                          updateTextEntry(entry.id, {
                            day: e.target.value
                              ? Number.parseInt(e.target.value, 10)
                              : null,
                          })
                        }
                        placeholder="Day"
                        aria-label="Birth day"
                        className="min-h-[34px] rounded-[7px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2 text-xs text-[var(--bd-text-primary)]"
                      />
                      <input
                        type="number"
                        min={1900}
                        max={new Date().getFullYear()}
                        value={entry.year ?? ''}
                        onChange={(e) =>
                          updateTextEntry(entry.id, {
                            year: e.target.value
                              ? Number.parseInt(e.target.value, 10)
                              : null,
                          })
                        }
                        placeholder="Year (opt.)"
                        aria-label="Birth year optional"
                        className="min-h-[34px] rounded-[7px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2 text-xs text-[var(--bd-text-primary)]"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  disabled={readyTextCount === 0}
                  onClick={handleCommitTextImport}
                  className="press-tactile inline-flex min-h-[42px] items-center rounded-[9px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold text-[var(--bd-btn-text)] disabled:opacity-50 cursor-pointer"
                >
                  Import {readyTextCount}{' '}
                  {readyTextCount === 1 ? 'birthday' : 'birthdays'}
                </button>
              </div>
            )}
          </div>
        </PaperSurface>

        {/* 3. BACKUP & RESTORE + 4. DATA INFORMATION */}
        <PaperSurface variant="scrap" className="space-y-4 p-5 sm:p-7">
          <div>
            <h2 className="font-display text-xl font-medium uppercase tracking-[0.04em] text-[var(--bd-text-primary)]">
              Backup &amp; Restore
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
              Exporting a JSON backup is the safest way to protect your data. To
              restore, use <strong>Import Data</strong> above—you will always
              see a preview before anything changes.
            </p>
          </div>

          <div className="border-t border-[var(--bd-border-subtle)] pt-4">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--bd-text-primary)]">
              <HardDrive className="h-4 w-4 text-[var(--bd-accent-strong)]" aria-hidden="true" />
              <span>Data Information</span>
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
              <li>
                · Stored locally in this browser using IndexedDB (with a
                localStorage fallback snapshot).
              </li>
              <li>
                · Currently holds <strong>{liveSummary.activeFriendCount}</strong>{' '}
                active friends, <strong>{liveSummary.archivedFriendCount}</strong>{' '}
                in BUD-STASH, <strong>{liveSummary.totalGiftCount}</strong> gift
                ideas, and <strong>{liveSummary.scratchpadNoteCount}</strong>{' '}
                scratchpad notes.
              </li>
              <li>
                · Cloud backup and cross-device sync are{' '}
                <strong>not available</strong> right now. Clearing browser data,
                resetting your browser, or switching devices can erase local
                records unless you keep an exported backup file.
              </li>
            </ul>
          </div>
        </PaperSurface>

        {/* CLEAR ALL BUD-DAY DATA (Two-step explicit confirmation) */}
        <PaperSurface
          variant="dotgrid"
          className="border-red-500/25 bg-red-500/5 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.05em] text-red-700 dark:text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Clear All BUD-DAY Data</span>
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
                Permanently deletes your profile, friends, BUD-STASH, gifts,
                notes, checklists, achievements, and preferences from this
                browser. Export a backup first.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setClearStep(1)}
              className="press-tactile inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-[9px] border border-red-500/40 px-4 text-xs font-semibold uppercase tracking-[0.04em] text-red-700 hover:bg-red-500/10 dark:text-red-400 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Clear All Data</span>
            </button>
          </div>
        </PaperSurface>
      </div>

      {/* Two-Step Clear All Confirmation Dialog */}
      {clearStep > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="bd-clear-all-title"
        >
          <div
            className="animate-backdrop-in fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[2px]"
            onClick={() => setClearStep(0)}
            aria-hidden="true"
          />
          <PaperSurface
            variant="parchment"
            className="animate-unveil relative z-10 w-full max-w-md p-6 shadow-[var(--bd-shadow-lg)]"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              <div>
                <h2
                  id="bd-clear-all-title"
                  className="font-display text-xl font-medium text-[var(--bd-text-primary)]"
                >
                  {clearStep === 1
                    ? 'Delete all BUD-DAY data?'
                    : 'Final confirmation'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
                  {clearStep === 1
                    ? 'This will erase every saved friend, birthday, gift idea, note, achievement, and profile setting stored in this browser. We strongly recommend exporting a backup first.'
                    : 'Once confirmed, all local BUD-DAY records will be erased immediately and cannot be recovered without a backup file.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setClearStep(0)}
                className="min-h-[44px] rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-sm font-medium text-[var(--bd-text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              {clearStep === 1 ? (
                <button
                  type="button"
                  onClick={() => setClearStep(2)}
                  className="min-h-[44px] rounded-[10px] bg-red-700 px-4 text-sm font-semibold text-white cursor-pointer"
                >
                  I Understand, Continue
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setClearStep(0);
                    onClearAllData();
                  }}
                  className="min-h-[44px] rounded-[10px] bg-red-700 px-4 text-sm font-semibold text-white cursor-pointer"
                >
                  Delete Everything
                </button>
              )}
            </div>
          </PaperSurface>
        </div>
      )}
    </section>
  );
}
