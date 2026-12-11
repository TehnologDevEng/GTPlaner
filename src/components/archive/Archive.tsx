import React, { useState, useMemo } from 'react';
import { AppTheme, CustomColumnTitles, Task } from '@/types';
import {
  Archive as ArchiveIcon,
  RotateCcw,
  Trash2,
  Search,
  Calendar,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { ru } from 'date-fns/locale';
import { BOARD_COLUMNS, COLUMN_META, getColumnTitle } from '@/constants/columns';
import { ThemeToggle } from '../common/ThemeToggle';

interface Props {
  tasks: Task[];
  customColumnTitles: CustomColumnTitles;
  onRestore: (id: string) => void;
  onDeletePermanently: (id: string) => void;
  onArchiveCompleted: () => void;
  onClearArchive: (olderThanDays?: number) => void;
  theme: AppTheme;
  onChangeTheme: (next: AppTheme) => void;
}

export function Archive({
  tasks,
  customColumnTitles,
  onRestore,
  onDeletePermanently,
  onArchiveCompleted,
  onClearArchive,
  theme,
  onChangeTheme,
}: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const archivedTasks = useMemo(() => {
    return tasks.filter((t) => t.columnId === 'archive');
  }, [tasks]);

  // Exclude habits since habits reset daily instead of archiving
  const completedOnBoardCount = useMemo(() => {
    return tasks.filter((t) => t.checked && t.columnId !== 'archive' && t.columnId !== 'habits').length;
  }, [tasks]);

  const categoryFilters = useMemo(
    () => [
      { id: 'all', label: 'Все' },
      ...BOARD_COLUMNS.map((c) => ({
        id: c.id,
        label: getColumnTitle(c.id, customColumnTitles),
      })),
      { id: 'inbox', label: 'Инбокс' },
    ],
    [customColumnTitles]
  );

  const filteredTasks = useMemo(() => {
    return archivedTasks.filter((task) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const inContent = task.content.toLowerCase().includes(query);
        const inNotes = (task.notes || '').toLowerCase().includes(query);
        if (!inContent && !inNotes) return false;
      }

      if (selectedCategory !== 'all') {
        const origin = task.originalColumnId || 'tasks';
        if (origin !== selectedCategory) return false;
      }

      if (selectedPeriod !== 'all') {
        const raw = task.completedAt || task.archivedAt;
        if (raw) {
          const taskDate = new Date(raw).getTime();
          const now = Date.now();
          if (selectedPeriod === 'today' && now - taskDate > 24 * 60 * 60 * 1000) return false;
          if (selectedPeriod === 'week' && now - taskDate > 7 * 24 * 60 * 60 * 1000) return false;
          if (selectedPeriod === 'month' && now - taskDate > 30 * 24 * 60 * 60 * 1000) return false;
        }
      }

      return true;
    });
  }, [archivedTasks, searchQuery, selectedCategory, selectedPeriod]);

  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    const sorted = [...filteredTasks].sort((a, b) => {
      const aTime = new Date(a.completedAt || a.archivedAt || 0).getTime();
      const bTime = new Date(b.completedAt || b.archivedAt || 0).getTime();
      return bTime - aTime;
    });

    sorted.forEach((task) => {
      let label = 'Ранее';
      const raw = task.completedAt || task.archivedAt;
      if (raw) {
        try {
          const date = new Date(raw);
          if (isToday(date)) label = 'Сегодня';
          else if (isYesterday(date)) label = 'Вчера';
          else label = format(date, 'd MMMM yyyy', { locale: ru });
        } catch {
          label = 'Ранее';
        }
      }

      if (!groups[label]) groups[label] = [];
      groups[label].push(task);
    });

    return groups;
  }, [filteredTasks]);

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    try {
      return format(new Date(iso), 'HH:mm');
    } catch {
      return '';
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col moleskine-canvas">
      {/* Header */}
      <header className="shrink-0 border-b border-[var(--border-subtle)] px-4 sm:px-6 md:px-8 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 sm:pt-[calc(1.25rem+env(safe-area-inset-top))] sm:pb-5 bg-[var(--bg-canvas)] z-10 sticky top-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent)]">
              <ArchiveIcon size={18} />
            </div>
            <div>
              <div className="flex items-baseline gap-2.5">
                <h1 className="font-signature text-[28px] leading-[1.3] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal">
                  Архив задач
                </h1>
                <span className="font-signature text-[21px] leading-[1.3] pb-0.5 text-[var(--accent)] hidden sm:inline">
                  история дней
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] tabular-nums mt-0.5">
                {archivedTasks.length > 0
                  ? `Сохранено в истории: ${archivedTasks.length}`
                  : 'Выполненные задачи структурируются по дням'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle theme={theme} onChangeTheme={onChangeTheme} className="md:hidden" />
            {completedOnBoardCount > 0 && (
              <button
                onClick={onArchiveCompleted}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] active:scale-95 rounded-lg transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 size={14} />
                <span>Архивировать выполненные ({completedOnBoardCount})</span>
              </button>
            )}

            {archivedTasks.length > 0 && (
              <>
                {confirmClear ? (
                  <div className="flex items-center gap-1.5 bg-[var(--danger-soft)] border border-[var(--danger)]/35 px-2.5 py-1 rounded-lg">
                    <span className="text-[11px] text-[var(--danger)] font-medium">Удалить всё?</span>
                    <button
                      onClick={() => {
                        onClearArchive();
                        setConfirmClear(false);
                      }}
                      className="text-[11px] font-semibold text-[var(--danger)] underline px-1 cursor-pointer"
                    >
                      Да
                    </button>
                    <button
                      onClick={() => setConfirmClear(false)}
                      className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-1 cursor-pointer"
                    >
                      Отмена
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmClear(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
                    title="Очистить весь архив"
                  >
                    <Trash2 size={14} />
                    <span className="hidden sm:inline">Очистить</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        {archivedTasks.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по архиву..."
                className="w-full pl-9 pr-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-lg text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition-colors"
              />
            </div>

            {/* Category filter tabs */}
            <div className="flex items-center gap-1 bg-[var(--bg-well)] p-1 rounded-lg border border-[var(--border-subtle)] overflow-x-auto max-w-full">
              {categoryFilters.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 text-[11px] rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Period selector */}
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as 'all' | 'today' | 'week' | 'month')}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-[var(--accent)] cursor-pointer"
            >
              <option value="all">За все время</option>
              <option value="today">За сегодня</option>
              <option value="week">За 7 дней</option>
              <option value="month">За 30 дней</option>
            </select>
          </div>
        )}
      </header>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-6 max-w-4xl w-full">
        {archivedTasks.length === 0 ? (
          <div className="h-[55vh] flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
              <ArchiveIcon size={28} />
            </div>
            <h3 className="text-base font-medium text-[var(--text-primary)]">Архив пока пуст</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Выполненные задачи на доске автоматически переносятся сюда при смене дня с сохранением даты и категории. Привычки остаются на доске и копят серию.
            </p>
            {completedOnBoardCount > 0 && (
              <button
                onClick={onArchiveCompleted}
                className="mt-2 flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <CheckCircle2 size={14} />
                <span>Перенести выполненные с доски ({completedOnBoardCount})</span>
              </button>
            )}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <p className="text-sm text-[var(--text-secondary)]">По вашему фильтру ничего не найдено</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedPeriod('all');
              }}
              className="mt-2 text-xs text-[var(--accent)] hover:underline cursor-pointer"
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {(Object.entries(groupedTasks) as [string, Task[]][]).map(([dateLabel, groupTasks]) => (
              <section key={dateLabel} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-[var(--accent)]" />
                    <h2 className="font-signature text-[22px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal">
                      {dateLabel}
                    </h2>
                  </div>
                  <div className="h-[1px] flex-1 bg-[var(--border-subtle)]" />
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {groupTasks.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {groupTasks.map((task) => {
                    const originId = task.originalColumnId || 'tasks';
                    const colMeta = COLUMN_META[originId] || COLUMN_META.tasks;
                    const colLabel = getColumnTitle(originId, customColumnTitles);
                    const timeStr = formatTime(task.completedAt || task.archivedAt);

                    return (
                      <div
                        key={task.id}
                        className="group bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl p-3.5 transition-all flex items-center justify-between gap-4 shadow-[0_1px_2px_rgba(31,29,26,0.03)] dark:shadow-none"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className="mt-0.5 text-[var(--success)] shrink-0">
                            <CheckCircle2 size={15} />
                          </div>
                          <div className="space-y-1 min-w-0 flex-1">
                            <p className="text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors line-through decoration-[var(--border-strong)] whitespace-pre-wrap break-words">
                              {task.content}
                            </p>
                            <div className="flex items-center flex-wrap gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                              <span className={`inline-flex items-center gap-1.5 ${colMeta.textColor}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${colMeta.dotColor}`} />
                                {colLabel}
                              </span>
                              {timeStr && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock size={10} />
                                    {timeStr}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onRestore(task.id)}
                            className="flex items-center gap-1.5 text-xs text-[var(--accent)] bg-[var(--accent-soft)] hover:opacity-90 border border-[var(--accent-border)] px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap"
                            title={`Вернуть в «${colLabel}»`}
                          >
                            <RotateCcw size={13} />
                            <span className="hidden sm:inline">Вернуть</span>
                          </button>

                          <button
                            onClick={() => onDeletePermanently(task.id)}
                            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] rounded-lg transition-colors cursor-pointer"
                            title="Удалить навсегда"
                            aria-label="Удалить задачу навсегда"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
