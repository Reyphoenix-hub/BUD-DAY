import React, { useState } from 'react';
import { Check, Pencil, Plus, Square, CheckSquare, Trash2, X } from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { PreparationTask } from '@/src/types';

interface PreparationChecklistSectionProps {
  tasks: PreparationTask[];
  onAddTask: (title: string) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, title: string) => void;
  onDeleteTask: (taskId: string) => void;
}

const SUGGESTED_TASKS = [
  'Think of a gift',
  'Prepare a personal birthday message',
  'Plan a celebration',
  'Remember a special memory',
  'Decide when to contact them',
];

export function PreparationChecklistSection({
  tasks,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
}: PreparationChecklistSectionProps) {
  const [newTask, setNewTask] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const completedCount = tasks.filter((t) => t.completed).length;

  const remainingSuggestions = SUGGESTED_TASKS.filter(
    (s) => !tasks.some((t) => t.title.toLowerCase() === s.toLowerCase())
  );

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newTask.trim()) return;
    onAddTask(newTask);
    setNewTask('');
  };

  const handleSaveEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingId || !editTitle.trim()) return;
    onUpdateTask(editingId, editTitle);
    setEditingId(null);
    setEditTitle('');
  };

  const inputClass =
    'min-h-[44px] flex-1 min-w-0 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-[15px] text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm';

  return (
    <PaperSurface
      variant="dotgrid"
      className="p-5 sm:p-6"
      id="bd-preparation-checklist"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
          Getting Ready for Their BUD-DAY
        </h2>
        {tasks.length > 0 && (
          <span className="text-xs font-medium text-[var(--bd-text-secondary)] tabular-nums">
            {completedCount} of {tasks.length}{' '}
            {tasks.length === 1 ? 'thing' : 'things'} ready.
          </span>
        )}
      </div>

      {/* Add custom task */}
      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a preparation task…"
          aria-label="New preparation task"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={!newTask.trim()}
          className="press-tactile inline-flex min-h-[44px] items-center justify-center gap-1 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>

      {/* Optional suggestion chips */}
      {remainingSuggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {remainingSuggestions.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => onAddTask(label)}
              className="press-tactile min-h-[34px] rounded-[7px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-2.5 text-[11px] font-medium text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
            >
              + {label}
            </button>
          ))}
        </div>
      )}

      {/* Checklist items */}
      {tasks.length > 0 && (
        <ul className="mt-4 space-y-2">
          {tasks.map((task) => {
            const isEditing = editingId === task.id;
            if (isEditing) {
              return (
                <li key={task.id}>
                  <form
                    onSubmit={handleSaveEdit}
                    className="flex items-center gap-2 rounded-[9px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)] p-2"
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="Edit task title"
                      autoFocus
                      className={inputClass}
                    />
                    <button
                      type="submit"
                      aria-label="Save task"
                      className="press-tactile flex h-10 w-10 items-center justify-center rounded-[7px] bg-[var(--bd-btn-bg)] text-[var(--bd-btn-text)] cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel edit"
                      className="press-tactile flex h-10 w-10 items-center justify-center rounded-[7px] text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </form>
                </li>
              );
            }

            return (
              <li
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-2.5 py-2"
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-pressed={task.completed}
                  className="press-tactile flex min-h-[40px] min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                >
                  {task.completed ? (
                    <CheckSquare
                      className="h-[19px] w-[19px] shrink-0 text-[var(--bd-accent-strong)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="h-[19px] w-[19px] shrink-0 text-[var(--bd-text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`truncate text-sm ${
                      task.completed
                        ? 'text-[var(--bd-text-muted)] line-through'
                        : 'text-[var(--bd-text-primary)]'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(task.id);
                      setEditTitle(task.title);
                    }}
                    aria-label={`Edit task ${task.title}`}
                    className="press-tactile flex h-9 w-9 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="press-tactile flex h-9 w-9 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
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
