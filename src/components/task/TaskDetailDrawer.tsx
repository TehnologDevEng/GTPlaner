import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Trash2,
  Plus,
  Flame,
  Flag,
  Folder,
  Timer,
  FileText,
  ListChecks,
  Calendar,
} from 'lucide-react';
import { addDays, format, subDays } from 'date-fns';
import { ru } from 'date-fns/locale';
import { CustomColumnTitles, Subtask, Task, TaskPriority } from '@/types';
import { BOARD_COLUMNS, COLUMN_META, getColumnTitle } from '@/constants/columns';
import { AutoGrowTextarea } from '../common/AutoGrowTextarea';

interface Props {
  task: Task | null;
  customColumnTitles: CustomColumnTitles;
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onStartFocus: (task: { id: string; content: string }) => void;
}

const PRIORITIES: { id: TaskPriority | 'none'; label: string; dot: string }[] = [
  { id: 'none', label: 'Обычный', dot: 'bg-[var(--text-muted)]' },
  { id: 'low', label: 'Низкий', dot: 'bg-[#2B7A9E] dark:bg-sky-400' },
  { id: 'medium', label: 'Средний', dot: 'bg-[#C97A16] dark:bg-amber-400' },
  { id: 'high', label: 'Высокий', dot: 'bg-[#C84638] dark:bg-rose-500' },
];

export const TaskDetailDrawer: React.FC<Props> = ({
  task,
  customColumnTitles,
  onClose,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onStartFocus,
}) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.content);
      setNotes(task.notes || '');
      setNewSubtask('');
    }
  }, [task?.id]);

  useEffect(() => {
    if (!task) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task) return null;

  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.checked).length;

  const now = new Date();
  const todayKey = format(now, 'yyyy-MM-dd');
  const tomorrowKey = format(addDays(now, 1), 'yyyy-MM-dd');
  const isOverdue = Boolean(task.dueDate && !task.checked && task.dueDate < todayKey);

  // 14-day Moleskine habit dot-grid
  const habitHistorySet = new Set(task.habitHistory || []);
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const d = subDays(now, 13 - i);
    const key = format(d, 'yyyy-MM-dd');
    const shortDay = format(d, 'EEEEEE', { locale: ru });
    return {
      key,
      label: shortDay.charAt(0).toUpperCase() + shortDay.slice(1),
      fullDate: format(d, 'd MMM', { locale: ru }),
      done: habitHistorySet.has(key) || (key === todayKey && task.checked),
      isToday: key === todayKey,
    };
  });
  const habitDoneLast14 = last14Days.filter((d) => d.done).length;

  const commitTitle = () => {
    const clean = title.trim();
    if (clean && clean !== task.content) {
      onUpdateTask(task.id, { content: clean });
    } else if (!clean) {
      setTitle(task.content);
    }
  };

  const commitNotes = () => {
    if (notes !== (task.notes || '')) {
      onUpdateTask(task.id, { notes: notes.trim() || undefined });
    }
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSubtask.trim();
    if (!clean || subtasks.length >= 30) return;
    const next: Subtask[] = [
      ...subtasks,
      { id: `sub-${Date.now()}`, content: clean.slice(0, 300), checked: false },
    ];
    onUpdateTask(task.id, { subtasks: next });
    setNewSubtask('');
  };

  const handleToggleSubtask = (subId: string) => {
    const next = subtasks.map((s) => (s.id === subId ? { ...s, checked: !s.checked } : s));
    onUpdateTask(task.id, { subtasks: next });
  };

  const handleDeleteSubtask = (subId: string) => {
    const next = subtasks.filter((s) => s.id !== subId);
    onUpdateTask(task.id, { subtasks: next });
  };

  const handlePriorityChange = (p: TaskPriority | 'none') => {
    onUpdateTask(task.id, { priority: p === 'none' ? undefined : p });
  };

  const handleColumnChange = (colId: string) => {
    onUpdateTask(task.id, { columnId: colId });
  };

  const handleDueDateChange = (nextDate?: string) => {
    onUpdateTask(task.id, { dueDate: nextDate || undefined });
  };

  const allTargetColumns = [
    ...BOARD_COLUMNS.map((c) => ({ id: c.id, title: getColumnTitle(c.id, customColumnTitles) })),
    { id: 'inbox', title: 'Инбокс' },
  ];

  const colMeta = COLUMN_META[task.columnId] || COLUMN_META.tasks;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 sm:backdrop-blur-xs z-40"
        onClick={onClose}
      />
      <aside className="fixed inset-y-0 right-0 h-dvh w-full sm:w-[420px] bg-[var(--bg-sidebar)] sm:border-l border-[var(--border-subtle)] z-50 flex flex-col shadow-2xl">
        {/* Top bar */}
        <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] pt-[calc(env(safe-area-inset-top)+0.35rem)] sm:pt-0">
          <div className="h-[56px] px-4 sm:px-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${colMeta.dotColor}`} />
              <span className="truncate">{getColumnTitle(task.columnId, customColumnTitles)}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {task.columnId !== 'archive' && (
                <button
                  onClick={() => {
                    onStartFocus({ id: task.id, content: task.content });
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  title="Запустить 25-минутную сессию фокуса"
                >
                  <Timer size={14} />
                  <span>Фокус 25м</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer"
                aria-label="Закрыть детали задачи"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Title & check toggle */}
          <div className="flex items-start gap-3">
            <button
              onClick={() => onToggleTask(task.id)}
              className="mt-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors shrink-0 cursor-pointer"
              aria-label="Переключить выполнение"
            >
              {task.checked ? (
                <CheckCircle2 size={18} className="text-[var(--accent)]" />
              ) : (
                <Circle size={18} strokeWidth={2.2} />
              )}
            </button>
            <AutoGrowTextarea
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  commitTitle();
                  (e.target as HTMLTextAreaElement).blur();
                }
              }}
              rows={1}
              maxHeight={320}
              maxLength={500}
              className={`flex-1 bg-transparent text-base font-medium leading-snug tracking-tight outline-none border border-transparent focus:border-[var(--border-strong)] focus:bg-[var(--bg-card)] rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors ${
                task.checked ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
              }`}
              placeholder="Название задачи..."
            />
          </div>

          {/* Habit streak + 14-day Moleskine dot-grid (if habit) */}
          {task.columnId === 'habits' && (
            <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Flame size={18} className="text-[var(--warning)]" />
                  <div>
                    <p className="text-xs font-medium text-[var(--text-primary)]">Текущая серия</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Сбрасывается автоматически каждое утро
                    </p>
                  </div>
                </div>
                <span className="text-lg font-semibold text-[var(--warning)] tabular-nums">
                  {task.streak || 0} дн.
                </span>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
                  <span>Последние 14 дней</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {habitDoneLast14} из 14
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {last14Days.map((day) => (
                    <div
                      key={day.key}
                      title={`${day.fullDate}: ${day.done ? 'выполнено' : 'пропущено'}`}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className={`w-6 h-6 rounded-md transition-colors flex items-center justify-center ${
                          day.done
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-well)] border border-[var(--border-subtle)]'
                        } ${day.isToday ? 'ring-2 ring-[var(--accent-border)] ring-offset-1 ring-offset-[var(--bg-card)]' : ''}`}
                      >
                        {day.done && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span
                        className={`text-[9px] tabular-nums ${
                          day.isToday ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {day.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Properties: Due Date, Column & Priority */}
          <div className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
            {/* Due Date (optional for regular tasks) */}
            {task.columnId !== 'habits' && task.columnId !== 'archive' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Calendar size={13} />
                    <span>Срок</span>
                  </label>
                  {isOverdue && (
                    <span className="text-[11px] font-medium text-[var(--danger)]">
                      Просрочено
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDueDateChange(todayKey)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                      task.dueDate === todayKey
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)] font-medium'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    Сегодня
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDueDateChange(tomorrowKey)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                      task.dueDate === tomorrowKey
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)] font-medium'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    Завтра
                  </button>
                  <input
                    type="date"
                    value={task.dueDate || ''}
                    onChange={(e) => handleDueDateChange(e.target.value || undefined)}
                    aria-label="Выбрать дату срока"
                    className="flex-1 min-w-[132px] px-2.5 py-1.5 rounded-lg text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-[var(--text-primary)] outline-none cursor-pointer"
                  />
                  {task.dueDate && (
                    <button
                      type="button"
                      onClick={() => handleDueDateChange(undefined)}
                      className="px-2 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
                      title="Убрать срок"
                    >
                      Сбросить
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Category / Column */}
            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                <Folder size={13} />
                <span>Колонка</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {allTargetColumns.map((col) => {
                  const active = task.columnId === col.id;
                  const meta = COLUMN_META[col.id] || COLUMN_META.tasks;
                  return (
                    <button
                      key={col.id}
                      onClick={() => handleColumnChange(col.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-card)] border-[var(--accent-border)] text-[var(--text-primary)] font-medium'
                          : 'bg-[var(--bg-card)]/60 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotColor}`} />
                      <span className="truncate">{col.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority */}
            <div className="space-y-1.5">
              <label className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                <Flag size={13} />
                <span>Приоритет</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {PRIORITIES.map((p) => {
                  const active = (task.priority || 'none') === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handlePriorityChange(p.id)}
                      className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[var(--bg-card)] border-[var(--accent-border)] text-[var(--text-primary)] font-medium'
                          : 'bg-[var(--bg-card)]/60 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${p.dot}`} />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
            <label className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
              <FileText size={13} />
              <span>Заметка</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={commitNotes}
              rows={4}
              maxLength={5000}
              placeholder="Добавьте контекст, ссылки или детали задачи..."
              className="w-full bg-[var(--bg-card)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl p-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] leading-relaxed outline-none resize-y transition-colors"
            />
          </div>

          {/* Subtasks */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <label className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                <ListChecks size={13} />
                <span>Подзадачи</span>
              </label>
              {subtasks.length > 0 && (
                <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {completedSubtasks}/{subtasks.length}
                </span>
              )}
            </div>

            {subtasks.length > 0 && (
              <div className="space-y-1.5">
                {subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="group flex items-start justify-between gap-2 px-3 py-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg"
                  >
                    <button
                      onClick={() => handleToggleSubtask(sub.id)}
                      className="flex items-start gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {sub.checked ? (
                        <CheckCircle2 size={14} className="text-[var(--accent)] shrink-0 mt-0.5" />
                      ) : (
                        <Circle size={14} className="text-[var(--text-muted)] hover:text-[var(--accent)] shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-[13px] leading-snug whitespace-pre-wrap break-words min-w-0 flex-1 ${
                          sub.checked ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {sub.content}
                      </span>
                    </button>
                    <button
                      onClick={() => handleDeleteSubtask(sub.id)}
                      className="p-1 -mt-0.5 text-[var(--text-muted)] hover:text-[var(--danger)] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                      aria-label="Удалить подзадачу"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddSubtask} className="flex items-end gap-2">
              <AutoGrowTextarea
                rows={1}
                maxHeight={180}
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
                maxLength={300}
                placeholder="Добавить подзадачу..."
                className="flex-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-lg px-3 py-2 text-[13px] leading-snug text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!newSubtask.trim() || subtasks.length >= 30}
                className="p-2.5 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] disabled:opacity-40 text-[var(--accent)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer shrink-0"
                aria-label="Добавить подзадачу"
              >
                <Plus size={14} />
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex items-center justify-between">
          <button
            onClick={() => {
              onDeleteTask(task.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--danger)] hover:bg-[var(--danger-soft)] rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Удалить задачу</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] rounded-lg transition-colors cursor-pointer"
          >
            Готово
          </button>
        </div>
      </aside>
    </>
  );
};
