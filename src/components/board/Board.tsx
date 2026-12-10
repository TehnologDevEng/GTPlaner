import { useRef, useState } from 'react';
import { AppTheme, BoardColumnId, CustomColumnTitles, Task } from '@/types';
import { BoardColumn } from './BoardColumn';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useAuth } from '../../context/AuthContext';
import { usePomodoro } from '../../context/PomodoroContext';
import { COLUMN_META, getBoardColumns } from '@/constants/columns';
import { Timer, Pause, Play, Search, SlidersHorizontal } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';

type BoardFilter = 'all' | 'active' | 'high';

const FILTER_OPTIONS: { id: BoardFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'high', label: 'Важные' },
];

interface Props {
  tasks: Task[];
  customColumnTitles: CustomColumnTitles;
  onToggleTask: (id: string) => void;
  onAddTask: (columnId: string, content: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onSelectTask: (task: Task) => void;
  onRenameColumn: (columnId: BoardColumnId, newTitle: string) => void;
  onOpenCommandMenu: () => void;
  theme: AppTheme;
  onChangeTheme: (next: AppTheme) => void;
}

export function Board({
  tasks,
  customColumnTitles,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSelectTask,
  onRenameColumn,
  onOpenCommandMenu,
  theme,
  onChangeTheme,
}: Props) {
  const { user } = useAuth();
  const { isRunning, secondsLeft, focusedTask, toggleRunning } = usePomodoro();
  const [filter, setFilter] = useState<BoardFilter>('all');
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [activeColId, setActiveColId] = useState<BoardColumnId>('focus');

  const today = format(new Date(), 'EEEE, d MMMM', { locale: ru });
  const formattedToday = today.charAt(0).toUpperCase() + today.slice(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const columns = getBoardColumns(customColumnTitles);

  const scrollToColumn = (colId: BoardColumnId) => {
    setActiveColId(colId);
    const el = document.getElementById(`column-${colId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const handleBoardScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const centerX = containerRect.left + containerRect.width * 0.4;
    let closestId: BoardColumnId = activeColId;
    let minDist = Infinity;

    for (const col of columns) {
      const el = document.getElementById(`column-${col.id}`);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const colCenter = rect.left + rect.width / 2;
      const dist = Math.abs(colCenter - centerX);
      if (dist < minDist) {
        minDist = dist;
        closestId = col.id;
      }
    }
    if (closestId !== activeColId) {
      setActiveColId(closestId);
    }
  };

  const applyFilter = (colTasks: Task[]) => {
    if (filter === 'active') return colTasks.filter((t) => !t.checked);
    if (filter === 'high') return colTasks.filter((t) => t.priority === 'high' && !t.checked);
    return colTasks;
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const showActiveTimer = isRunning || focusedTask !== null;

  return (
    <div className="flex-1 min-h-0 flex flex-col moleskine-canvas">
      <header className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] z-10 sticky top-0 pt-[env(safe-area-inset-top)]">
        {/* Top bar */}
        <div className="h-[54px] sm:h-[58px] flex items-center justify-between gap-3 px-4 sm:px-6 md:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="font-signature text-[24px] sm:text-[26px] leading-[1.35] text-[var(--text-primary)] tracking-wide truncate py-0.5">
              {formattedToday}
            </h1>
            <span className="text-[var(--border-strong)] hidden sm:inline">/</span>
            <span className="font-signature text-[24px] leading-[1.35] text-[var(--accent)] hidden sm:inline whitespace-nowrap py-0.5">
              Ежедневник
            </span>
            {user && (
              <span className="hidden 2xl:inline-flex items-center gap-1.5 text-[11px] text-[var(--success)] ml-2 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
                Синхронизация активна
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Active Pomodoro indicator when working on board */}
            {showActiveTimer && (
              <button
                onClick={toggleRunning}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--text-primary)] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                title={focusedTask ? `Фокус: ${focusedTask.content}` : 'Таймер фокуса'}
              >
                <Timer size={13} className="text-[var(--accent)]" />
                <span className="font-mono tabular-nums text-[var(--accent)] font-medium">
                  {mins}:{secs}
                </span>
                {isRunning ? (
                  <Pause size={11} className="text-[var(--text-secondary)]" />
                ) : (
                  <Play size={11} className="text-[var(--text-secondary)]" />
                )}
              </button>
            )}

            {/* Segmented filter on tablet/desktop */}
            <div className="hidden md:flex items-center bg-[var(--bg-well)] p-0.5 rounded-lg border border-[var(--border-subtle)]">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    filter === opt.id
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.06)] dark:shadow-none'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Mobile filter toggle */}
            <button
              type="button"
              onClick={() => setShowMobileFilter((prev) => !prev)}
              className={`md:hidden h-8 px-2 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                filter !== 'all' || showMobileFilter
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)] font-medium'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
              aria-label="Фильтр задач"
              title="Фильтр задач"
            >
              <SlidersHorizontal size={14} />
              {filter !== 'all' && (
                <span className="text-[11px]">
                  {filter === 'active' ? 'Акт.' : 'Важн.'}
                </span>
              )}
            </button>

            {/* Quick Search button (essential on iPhone & iPad touch without ⌘K) */}
            <button
              type="button"
              onClick={onOpenCommandMenu}
              className="h-8 w-8 md:w-auto md:px-2.5 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              aria-label="Поиск и быстрые команды"
              title="Поиск и быстрые команды (⌘K)"
            >
              <Search size={14} />
              <span className="hidden xl:inline text-[11px]">Поиск</span>
            </button>

            {/* Mobile Sun/Moon icon theme toggle */}
            <ThemeToggle theme={theme} onChangeTheme={onChangeTheme} className="md:hidden" />

            {/* Quick jump tabs for wide desktop */}
            <div className="hidden xl:flex items-center gap-1.5 pl-1 border-l border-[var(--border-subtle)]">
              {columns.map((c) => (
                <button
                  key={c.id}
                  onClick={() => scrollToColumn(c.id)}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors border border-[var(--border-subtle)] whitespace-nowrap cursor-pointer"
                >
                  {c.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile expandable segmented filter row */}
        {showMobileFilter && (
          <div className="md:hidden px-4 pb-2">
            <div className="flex items-center bg-[var(--bg-well)] p-0.5 rounded-lg border border-[var(--border-subtle)]">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`flex-1 text-xs py-1.5 rounded-md transition-colors cursor-pointer ${
                    filter === opt.id
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.06)] dark:shadow-none'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mobile & Tablet column quick-jump strip */}
        <div
          className="flex xl:hidden items-center gap-1.5 overflow-x-auto px-4 sm:px-6 md:px-8 pb-2.5 pt-0.5"
          style={{ scrollbarWidth: 'none' }}
        >
          {columns.map((c) => {
            const colTasks = applyFilter(tasks.filter((t) => t.columnId === c.id));
            const dotColor = COLUMN_META[c.id]?.dotColor || 'bg-[var(--accent)]';
            const isActive = activeColId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => scrollToColumn(c.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--bg-card)] border-[var(--accent-border)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                    : 'bg-transparent border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                <span>{c.title}</span>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {colTasks.length}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <div
        ref={scrollContainerRef}
        onScroll={handleBoardScroll}
        className="flex-1 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory sm:snap-none"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="flex gap-4 sm:gap-6 h-full items-start px-4 sm:px-6 md:px-8 py-4 sm:py-6 w-max">
          {columns.map((col) => {
            const rawColumnTasks = tasks.filter((t) => t.columnId === col.id);
            const visibleTasks = applyFilter(rawColumnTasks);
            return (
              <div
                key={col.id}
                id={`column-${col.id}`}
                className="h-full flex snap-center sm:snap-align-none"
              >
                <BoardColumn
                  column={col}
                  tasks={visibleTasks}
                  totalColumnCount={rawColumnTasks.length}
                  isFiltered={filter !== 'all'}
                  onToggleTask={onToggleTask}
                  onAddTask={onAddTask}
                  onUpdateTask={onUpdateTask}
                  onDeleteTask={onDeleteTask}
                  onSelectTask={onSelectTask}
                  onRenameColumn={onRenameColumn}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
