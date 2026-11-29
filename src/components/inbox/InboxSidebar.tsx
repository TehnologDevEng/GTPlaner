import React, { useState } from 'react';
import { Task } from '@/types';
import { X, Plus, Inbox } from 'lucide-react';
import { SortableTask } from '../board/SortableTask';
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

  return (
    <>
      {isOpen && (
        <div
          className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity ${
            isDragging ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          onClick={onClose}
        />
      )}
      <div
        className={`fixed top-0 right-0 h-full h-[100dvh] w-full sm:w-80 bg-[#0E0E0F] border-l border-[#222222] z-50 transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } ${isDragging ? 'pointer-events-none' : ''}`}
      >
        <div className="shrink-0 border-b border-[#222222] bg-[#0E0E0F] pt-[env(safe-area-inset-top)]">
          <div className="h-[58px] flex items-center justify-between px-4 sm:px-5">
            <div className="flex items-center gap-2.5 text-[#F7F8F8]">
              <Inbox size={17} className="text-[#00BCC5]" />
              <span className="font-medium tracking-tight text-sm">Инбокс</span>
              <span className="text-xs text-[#8A8F98] tabular-nums">{tasks.length}</span>
            </div>
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 sm:px-2 text-xs font-medium text-[#D1D5DB] sm:text-[#8A8F98] hover:text-[#F7F8F8] bg-[#1A1A1F] sm:bg-transparent hover:bg-[#1C1C20] border border-[#2B2B32] sm:border-transparent rounded-lg transition-colors cursor-pointer"
              aria-label="Закрыть Инбокс"
            >
              <span className="sm:hidden">Закрыть</span>
              <X size={17} />
            </button>
          </div>
        </div>

        <div
          ref={setNodeRef}
          className={`flex-1 overflow-y-auto p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-2 transition-colors ${
            isOver ? 'bg-[#1A1A1C]/50' : ''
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
            <p className="text-xs text-[#666] text-center py-8 px-4 leading-relaxed">
              Скидывайте сюда быстрые мысли и идеи, а позже перетаскивайте их в нужные колонки дня.
            </p>
          )}

          {isAdding ? (
            <form onSubmit={handleAdd} className="mt-2">
              <input
                type="text"
                autoFocus
                maxLength={500}
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onBlur={handleAdd}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setNewTaskText('');
                    setIsAdding(false);
                  }
                }}
                className="w-full bg-[#161618] border border-[#00BCC5] rounded-xl p-3 text-[13px] text-[#F7F8F8] outline-none shadow-sm"
                placeholder="Быстрая мысль..."
              />
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 text-[13px] text-[#8A8F98] hover:text-[#F7F8F8] p-3 border border-dashed border-[#333] hover:border-[#555] hover:bg-[#1A1A1C] rounded-xl transition-all mt-2 w-full text-left font-medium cursor-pointer"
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
