import React, { useState, useRef, useEffect } from 'react';
import { Task } from '@/types';
import {
  GripVertical,
  Circle,
  CheckCircle2,
  Pencil,
  Trash2,
  Flame,
  FileText,
  ListChecks,
  Calendar,
} from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { addDays, format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AutoGrowTextarea } from '../common/AutoGrowTextarea';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onUpdate?: (id: string, updates: Partial<Task>) => void;
  onDelete?: (id: string) => void;
  onSelect?: (task: Task) => void;
  isOverlay?: boolean;
}

const PRIORITY_DOT: Record<string, string> = {
  high: 'bg-[#C84638] dark:bg-rose-500',
  medium: 'bg-[#C97A16] dark:bg-amber-400',
  low: 'bg-[#2B7A9E] dark:bg-sky-400',
};

function formatDueMeta(dueDate?: string, checked?: boolean): { label: string; className: string } | null {
  if (!dueDate) return null;
  const parts = dueDate.split('-').map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;

  const now = new Date();
  const todayKey = format(now, 'yyyy-MM-dd');
  const tomorrowKey = format(addDays(now, 1), 'yyyy-MM-dd');
  const parsedDate = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  const shortDate = format(parsedDate, 'd MMM', { locale: ru }).replace('.', '');

  if (!checked && dueDate < todayKey) {
    return {
      label: `Просрочено · ${shortDate}`,
      className: 'text-[var(--danger)] font-medium',
    };
  }
  if (dueDate === todayKey) {
    return {
      label: 'Сегодня',
      className: checked ? 'text-[var(--text-muted)]' : 'text-[var(--accent)] font-medium',
    };
  }
  if (dueDate === tomorrowKey) {
    return {
      label: 'Завтра',
      className: 'text-[var(--text-secondary)]',
    };
  }
  return {
    label: shortDate,
    className: 'text-[var(--text-secondary)]',
  };
}

export const SortableTask: React.FC<Props> = ({
  task,
  onToggle,
  onUpdate,
  onDelete,
  onSelect,
  isOverlay,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.content);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'Task', task },
    disabled: isEditing,
  });

  useEffect(() => {
    if (isEditing) {
      setEditValue(task.content);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 10);
    }
  }, [isEditing, task.content]);

  const commitEdit = () => {
    const clean = editValue.trim();
    if (clean && clean !== task.content && onUpdate) {
      onUpdate(task.id, { content: clean });
    }
    setIsEditing(false);
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    touchAction: isEditing ? ('auto' as const) : isDragging ? ('none' as const) : ('pan-y' as const),
  };

  const subtasksTotal = task.subtasks?.length || 0;
  const subtasksDone = task.subtasks?.filter((s) => s.checked).length || 0;
  const hasNotes = Boolean(task.notes && task.notes.trim().length > 0);
  const showStreak = task.columnId === 'habits' && (task.streak || 0) > 0;
  const dueMeta = task.columnId !== 'habits' ? formatDueMeta(task.dueDate, task.checked) : null;
  const hasMeta = showStreak || subtasksTotal > 0 || hasNotes || Boolean(task.priority) || Boolean(dueMeta);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isOverlay && !isEditing ? attributes : {})}
      {...(!isOverlay && !isEditing ? listeners : {})}
      onDoubleClick={(e) => {
        if (isOverlay || !onUpdate) return;
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`group relative bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl p-3 transition-colors shadow-[0_1px_2px_rgba(31,29,26,0.04)] dark:shadow-sm ${
        isEditing
          ? 'border-[var(--accent)] cursor-text'
          : 'cursor-grab active:cursor-grabbing draggable-card select-none'
      } ${isDragging && !isOverlay ? 'opacity-30 scale-[0.98]' : 'opacity-100'} ${
        isOverlay
          ? 'shadow-2xl shadow-black/20 dark:shadow-black/80 border-[var(--accent)] scale-105 rotate-1 cursor-grabbing bg-[var(--bg-card)] ring-1 ring-[var(--accent-border)]'
          : ''
      }`}
    >
      <div className="absolute left-1.5 top-3.5 text-[var(--text-muted)] opacity-45 group-hover:opacity-90 transition-opacity p-0.5 touch-none">
        <GripVertical size={13} />
      </div>

      <div className="flex items-start gap-2.5 pl-3.5 pr-1">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          className="mt-[2px] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors shrink-0 cursor-pointer"
          aria-label="Отметить задачу"
        >
          {task.checked ? (
            <CheckCircle2 size={15} className="text-[var(--accent)]" />
          ) : (
            <Circle size={15} strokeWidth={2.3} />
          )}
        </button>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <AutoGrowTextarea
              ref={inputRef}
              rows={1}
              value={editValue}
              maxLength={500}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={commitEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  commitEdit();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  setIsEditing(false);
                }
              }}
              className="w-full bg-transparent text-[13px] leading-snug font-medium text-[var(--text-primary)] outline-none"
            />
          ) : (
            <p
              onPointerDown={(e) => {
                if (e.detail === 2) e.stopPropagation();
              }}
              onClick={(e) => {
                if (isOverlay || !onSelect) return;
                e.stopPropagation();
                onSelect(task);
              }}
              className={`text-[13px] leading-snug font-medium tracking-tight mt-[1px] whitespace-pre-wrap break-words ${
                task.checked ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
              } ${onSelect ? 'cursor-pointer hover:text-[var(--accent)]' : ''}`}
            >
              {task.content}
            </p>
          )}

          {/* Clean unboxed metadata row */}
          {!isEditing && hasMeta && (
            <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 mt-1.5 text-[11px] text-[var(--text-secondary)] tabular-nums">
              {dueMeta && (
                <span className={`inline-flex items-center gap-1 ${dueMeta.className}`}>
                  <Calendar size={11} />
                  <span>{dueMeta.label}</span>
                </span>
              )}
              {task.priority && PRIORITY_DOT[task.priority] && (
                <span className="inline-flex items-center gap-1" title="Приоритет">
                  <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`} />
                  <span>
                    {task.priority === 'high'
                      ? 'Высокий'
                      : task.priority === 'medium'
                      ? 'Средний'
                      : 'Низкий'}
                  </span>
                </span>
              )}
              {showStreak && (
                <span className="inline-flex items-center gap-1 text-[var(--warning)] font-medium">
                  <Flame size={11} />
                  <span>{task.streak} дн.</span>
                </span>
              )}
              {subtasksTotal > 0 && (
                <span className="inline-flex items-center gap-1">
                  <ListChecks size={11} />
                  <span>
                    {subtasksDone}/{subtasksTotal}
                  </span>
                </span>
              )}
              {hasNotes && (
                <span className="inline-flex items-center gap-1" title="Есть заметка">
                  <FileText size={11} />
                </span>
              )}
            </div>
          )}
        </div>

        {/* Hover quick actions — floated on hover so full card width stays available for task text */}
        {!isOverlay && !isEditing && (onUpdate || onDelete) && (
          <div className="absolute right-2 top-2 flex items-center gap-0.5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto transition-opacity bg-[var(--bg-card)]/95 backdrop-blur-xs border border-[var(--border-subtle)] rounded-lg p-0.5 shadow-sm">
            {onUpdate && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded transition-colors cursor-pointer"
                title="Редактировать"
                aria-label="Редактировать задачу"
              >
                <Pencil size={12} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task.id);
                }}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] rounded transition-colors cursor-pointer"
                title="Удалить"
                aria-label="Удалить задачу"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
