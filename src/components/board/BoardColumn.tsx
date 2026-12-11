import React, { useState, useRef, useEffect } from 'react';
import { BoardColumnId, Column, Task } from '@/types';
import { Plus, Pencil } from 'lucide-react';
import { SortableTask } from './SortableTask';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { COLUMN_META } from '@/constants/columns';
import { AutoGrowTextarea } from '../common/AutoGrowTextarea';

interface Props {
  column: Column;
  tasks: Task[];
  totalColumnCount?: number;
  isFiltered?: boolean;
  onToggleTask: (id: string) => void;
  onAddTask: (columnId: string, content: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onSelectTask: (task: Task) => void;
  onRenameColumn: (columnId: BoardColumnId, newTitle: string) => void;
}

export const BoardColumn: React.FC<Props> = ({
  column,
  tasks,
  totalColumnCount,
  isFiltered,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSelectTask,
  onRenameColumn,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [colTitleInput, setColTitleInput] = useState(column.title);
  const renameInputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'Column', column },
  });

  useEffect(() => {
    setColTitleInput(column.title);
  }, [column.title]);

  useEffect(() => {
    if (isRenaming) {
      setTimeout(() => {
        renameInputRef.current?.focus();
        renameInputRef.current?.select();
      }, 10);
    }
  }, [isRenaming]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask(column.id, newTaskText.trim());
      setNewTaskText('');
    }
    setIsAdding(false);
  };

  const commitRename = () => {
    onRenameColumn(column.id, colTitleInput);
    setIsRenaming(false);
  };

  const columnColor = COLUMN_META[column.id]?.dotColor || 'bg-[var(--accent)]';

  return (
    <div className="w-[82vw] max-w-[310px] sm:w-[300px] shrink-0 flex flex-col max-h-full">
      <div className="group/col flex items-center justify-between mb-2.5 px-1 gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className={`w-2 h-2 rounded-full shrink-0 ${columnColor}`} />
          {isRenaming ? (
            <input
              ref={renameInputRef}
              value={colTitleInput}
              maxLength={60}
              onChange={(e) => setColTitleInput(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === 'Escape') {
                  setColTitleInput(column.title);
                  setIsRenaming(false);
                }
              }}
              className="w-full bg-[var(--bg-card)] border border-[var(--accent)] rounded px-1.5 py-0.5 text-[13px] font-medium text-[var(--text-primary)] outline-none"
            />
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <h3
                onDoubleClick={() => setIsRenaming(true)}
                title="Двойной клик для переименования"
                className="font-signature text-[24px] leading-[1.4] text-[var(--text-primary)] tracking-wide font-normal truncate cursor-text pt-0.5 pb-1"
              >
                {column.title}
              </h3>
              <button
                type="button"
                onClick={() => setIsRenaming(true)}
                className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] opacity-0 group-hover/col:opacity-100 transition-opacity cursor-pointer shrink-0"
                title="Переименовать колонку"
                aria-label="Переименовать колонку"
              >
                <Pencil size={11} />
              </button>
            </div>
          )}
        </div>
        <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums shrink-0">
          {tasks.length}
        </span>
      </div>

      {/* Scrollable area for cards */}
      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto space-y-2 pb-2 min-h-[100px] rounded-xl transition-colors ${
          isOver ? 'bg-[var(--bg-card-hover)]/70' : ''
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

        {isFiltered && tasks.length === 0 && (totalColumnCount ?? 0) > 0 && (
          <p className="text-xs text-[var(--text-muted)] px-2 py-3">
            Скрыто фильтром ({totalColumnCount})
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
              placeholder={
                column.id === 'habits' ? 'Новая привычка...' : 'Введите задачу...'
              }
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
            className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors mt-1 w-full text-left font-medium cursor-pointer"
          >
            <Plus size={14} />
            <span>{column.id === 'habits' ? 'Новая привычка' : 'Новая задача'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
