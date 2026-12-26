export const SCRATCHPAD_DRAFT_STORAGE_KEY = 'budday_scratchpad_draft_v1';

export interface ScratchpadDraft {
  content: string;
  editingNoteId: string | null;
}

export function createEmptyDraft(): ScratchpadDraft {
  return { content: '', editingNoteId: null };
}

export function loadScratchpadDraft(): ScratchpadDraft {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createEmptyDraft();
    }
    const raw = window.localStorage.getItem(SCRATCHPAD_DRAFT_STORAGE_KEY);
    if (!raw) return createEmptyDraft();
    const parsed = JSON.parse(raw) as Partial<ScratchpadDraft>;
    return {
      content: typeof parsed.content === 'string' ? parsed.content : '',
      editingNoteId:
        typeof parsed.editingNoteId === 'string' ? parsed.editingNoteId : null,
    };
  } catch {
    return createEmptyDraft();
  }
}

export function saveScratchpadDraft(draft: ScratchpadDraft): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (!draft.content.trim() && !draft.editingNoteId) {
      window.localStorage.removeItem(SCRATCHPAD_DRAFT_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(
      SCRATCHPAD_DRAFT_STORAGE_KEY,
      JSON.stringify(draft)
    );
  } catch {
    // Storage quota or privacy mode — ignore gracefully
  }
}

export function clearScratchpadDraft(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(SCRATCHPAD_DRAFT_STORAGE_KEY);
  } catch {
    // ignore gracefully
  }
}
