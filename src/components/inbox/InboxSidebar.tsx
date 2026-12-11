import React, { useState } from 'react';
import { Task } from '@/types';
import { X, Plus, Inbox } from 'lucide-react';
import { SortableTask } from '../board/SortableTask';
import { AutoGrowTextarea } from '../common/AutoGrowTextarea';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddTask: (columnId: string, content: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onSelectTask: (task: Task) => void;
  isDragging?: boolean;
}

export const InboxSidebar: React.FC<Props> = ({
  isOpen,
  onClose,
  tasks,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSelectTask,
  isDragging,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  const { setNodeRef, isOver } = useDroppable({
    id: 'inbox',
    data: { type: 'Column', column: { id: 'inbox', title: 'Инбокс' } },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask('inbox', newTaskText.trim());
      setNewTaskText('');
    }
    setIsAdding(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 sm:backdrop-blur-xs z-40 transition-opacity ${
          isDragging ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        onClick={onClose}
      />
      <div
        className={`fixed inset-y-0 right-0 h-dvh w-full sm:w-80 bg-[var(--bg-sidebar)] sm:border-l border-[var(--border-subtle)] z-50 flex flex-col ${
          isDragging ? 'pointer-events-none' : ''
        }`}
      >
        <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] pt-[calc(env(safe-area-inset-top)+0.35rem)] sm:pt-0">
          <div className="h-[56px] flex items-center justify-between px-4 sm:px-5">
            <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
              <Inbox size={17} className="text-[var(--accent)]" />
              <span className="font-signature text-[26px] leading-[1.35] tracking-wide font-normal py-0.5">
                Инбокс
              </span>
              <span className="text-xs text-[var(--text-secondary)] tabular-nums">{tasks.length}</span>
            </div>
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-3 sm:px-2 text-xs font-medium text-[var(--text-primary)] sm:text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] sm:bg-transparent hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] sm:border-transparent rounded-lg transition-colors cursor-pointer"
              aria-label="Закрыть Инбокс"
            >
              <span className="sm:hidden">Закрыть</span>
              <X size={16} />
            </button>
          </div>
        </div>

        <div
          ref={setNodeRef}
          className={`flex-1 min-h-0 overflow-y-auto p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-2 transition-colors ${
            isOver ? 'bg-[var(--bg-card-hover)]/60' : ''
          }`}
        >
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <SortableTask
                key={task.id}
                task={task}
                onToggle={onToggleTask}
                onUpdate={onUpdateTask}
                onDelete={onDeleteTask}
                onSelect={onSelectTask}
              />
            ))}
          </SortableContext>

          {tasks.length === 0 && !isAdding && (
            <p className="text-xs text-[var(--text-muted)] text-center py-8 px-4 leading-relaxed">
              Скидывайте сюда быстрые мысли и идеи, а позже перетаскивайте их в нужные колонки дня.
            </p>
          )}

          {isAdding ? (
            <form onSubmit={handleAdd} className="mt-2 bg-[var(--bg-card)] border border-[var(--accent)] rounded-xl p-2.5 shadow-sm space-y-2">
              <AutoGrowTextarea
                autoFocus
                rows={2}
                maxLength={500}
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onBlur={handleAdd}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAdd(e);
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setNewTaskText('');
                    setIsAdding(false);
                  }
                }}
                className="w-full bg-transparent text-[13px] leading-snug text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
                placeholder="Быстрая мысль..."
              />
              <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setNewTaskText('');
                    setIsAdding(false);
                  }}
                  className="px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-md transition-colors cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  onMouseDown={(e) => e.preventDefault()}
                  disabled={!newTaskText.trim()}
                  className="px-2.5 py-1 text-[11px] font-medium bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-white rounded-md transition-colors cursor-pointer"
                >
                  Добавить
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-3 border border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] rounded-xl transition-all mt-2 w-full text-left font-medium cursor-pointer"
            >
              <Plus size={14} />
              <span>Добавить в инбокс</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};
