import { cn } from '@/lib/utils';
import {
  Calendar,
  Command,
  Inbox,
  Settings,
  ListTodo,
  LayoutDashboard,
  Archive,
  PanelLeftClose,
  PanelLeftOpen,
  Headphones,
  Play,
  Pause,
  Timer,
  BookOpen,
  Moon,
} from 'lucide-react';
import { UserProfile } from './UserProfile';
import { useGlobalAudio } from '@/context/AudioContext';
import { usePomodoro } from '@/context/PomodoroContext';
import { AppTheme } from '@/types';

interface SidebarProps {
  currentView: 'board' | 'dashboard' | 'archive';
  setView: (view: 'board' | 'dashboard' | 'archive') => void;
  onToggleInbox: () => void;
  inboxCount: number;
  onOpenCommandMenu: () => void;
  onOpenSettings: () => void;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
}

export function Sidebar({
  currentView,
  setView,
  onToggleInbox,
  inboxCount,
  onOpenCommandMenu,
  onOpenSettings,
  syncStatus,
  isCollapsed,
  onToggleCollapse,
  theme,
  onToggleTheme,
}: SidebarProps) {
  const { isPlaying, station, togglePlay } = useGlobalAudio();
  const { isRunning, secondsLeft, toggleRunning } = usePomodoro();

  const pomoMins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const pomoSecs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <>
      {/* Desktop & Landscape iPad collapsible sidebar */}
      <aside
        className={cn(
          'hidden md:flex h-full bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] flex-col pt-6 pb-4 shrink-0 transition-[width,background-color,border-color] duration-200 ease-out',
          isCollapsed ? 'w-[68px]' : 'w-64'
        )}
      >
        {/* Brand header + collapse toggle */}
        <div
          className={cn(
            'mb-7 flex items-center text-[var(--text-primary)]',
            isCollapsed ? 'justify-center px-2 flex-col gap-3' : 'justify-between px-5'
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-md bg-[var(--accent)] flex items-center justify-center shadow-sm shrink-0">
              <ListTodo size={18} className="text-white" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col leading-none select-none">
                <span className="font-signature text-[28px] leading-[0.95] tracking-wide whitespace-nowrap">
                  <span className="text-[var(--accent)]">MY</span>
                  <span className="text-[var(--text-primary)]">Planer</span>
                </span>
                <svg
                  viewBox="0 0 112 8"
                  className="w-[96px] h-[6px] -mt-0.5 text-[var(--accent)] opacity-60"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 5.5C32 1.8 74 1.2 110 4.2"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer shrink-0"
            title={isCollapsed ? 'Развернуть меню' : 'Свернуть меню'}
            aria-label={isCollapsed ? 'Развернуть боковую панель' : 'Свернуть боковую панель'}
          >
            {isCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        {/* Quick utilities: Command menu & Inbox with live badge */}
        <div className="px-2.5 mb-5 space-y-0.5">
          <button
            onClick={onOpenCommandMenu}
            title="Командное меню (⌘K)"
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer group',
              isCollapsed && 'justify-center px-0'
            )}
          >
            <Command size={16} className="group-hover:text-[var(--accent)] transition-colors shrink-0" />
            {!isCollapsed && (
              <>
                <span className="truncate">Командное меню</span>
                <kbd className="ml-auto text-[10px] font-medium border border-[var(--border-strong)] px-1.5 py-0.5 rounded text-[var(--text-secondary)]">
                  ⌘K
                </kbd>
              </>
            )}
          </button>

          <button
            onClick={onToggleInbox}
            title={`Инбокс (${inboxCount})`}
            className={cn(
              'w-full relative flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer group',
              isCollapsed && 'justify-center px-0'
            )}
          >
            <Inbox size={16} className="group-hover:text-[var(--accent)] transition-colors shrink-0" />
            {!isCollapsed ? (
              <>
                <span className="truncate">Инбокс</span>
                <div className="ml-auto flex items-center gap-1.5">
                  {inboxCount > 0 && (
                    <span className="text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                      {inboxCount}
                    </span>
                  )}
                  <kbd className="text-[10px] font-medium border border-[var(--border-strong)] px-1.5 py-0.5 rounded text-[var(--text-secondary)]">
                    I
                  </kbd>
                </div>
              </>
            ) : (
              inboxCount > 0 && (
                <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-[var(--accent)] text-white dark:text-[#041416] text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {inboxCount > 9 ? '9+' : inboxCount}
                </span>
              )
            )}
          </button>
        </div>

        {!isCollapsed && (
          <div className="px-5 mb-2">
            <h3 className="text-xs font-semibold text-[var(--text-muted)] tracking-wider uppercase">
              Планер 2026
            </h3>
          </div>
        )}

        {/* Main navigation */}
        <div className="px-2.5 flex-1 overflow-y-auto space-y-0.5">
          <button
            onClick={() => setView('dashboard')}
            title="Дашборд"
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer',
              isCollapsed && 'justify-center px-0',
              currentView === 'dashboard'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            )}
          >
            <LayoutDashboard
              size={16}
              className={cn(
                'shrink-0',
                currentView === 'dashboard'
                  ? 'text-[var(--accent)]'
                  : isCollapsed
                  ? 'text-[var(--text-secondary)]'
                  : 'text-[var(--text-muted)]'
              )}
            />
            {!isCollapsed && <span>Дашборд</span>}
          </button>

          <button
            onClick={() => setView('board')}
            title="Сегодня"
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer',
              isCollapsed && 'justify-center px-0',
              currentView === 'board'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            )}
          >
            <Calendar
              size={16}
              className={cn(
                'shrink-0',
                currentView === 'board'
                  ? 'text-[var(--accent)]'
                  : isCollapsed
                  ? 'text-[var(--text-secondary)]'
                  : 'text-[var(--text-muted)]'
              )}
            />
            {!isCollapsed && <span>Сегодня</span>}
          </button>

          <button
            onClick={() => setView('archive')}
            title="Архив"
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer',
              isCollapsed && 'justify-center px-0',
              currentView === 'archive'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            )}
          >
            <Archive
              size={16}
              className={cn(
                'shrink-0',
                currentView === 'archive'
                  ? 'text-[var(--accent)]'
                  : isCollapsed
                  ? 'text-[var(--text-secondary)]'
                  : 'text-[var(--text-muted)]'
              )}
            />
            {!isCollapsed && <span>Архив</span>}
          </button>
        </div>

        {/* Bottom persistent mini-controls + profile + theme + settings */}
        <div className="px-2.5 mt-auto space-y-2 pt-3 border-t border-[var(--border-subtle)]">
          {/* Active Pomodoro mini-controller */}
          {isRunning && (
            <button
              onClick={toggleRunning}
              title="Пауза / Старт таймера фокуса"
              className={cn(
                'w-full flex items-center gap-2 px-2.5 py-2 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xl text-xs text-[var(--text-primary)] hover:opacity-90 transition-opacity cursor-pointer',
                isCollapsed && 'justify-center px-0'
              )}
            >
              <Timer size={14} className="text-[var(--accent)] shrink-0" />
              {!isCollapsed && (
                <>
                  <span className="font-mono tabular-nums text-[var(--accent)] font-medium">
                    {pomoMins}:{pomoSecs}
                  </span>
                  <Pause size={12} className="ml-auto text-[var(--text-secondary)]" />
                </>
              )}
            </button>
          )}

          {/* Persistent Lo-Fi Mini Player */}
          <button
            onClick={togglePlay}
            title={isPlaying ? `Пауза: ${station.name}` : `Включить ${station.name}`}
            className={cn(
              'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-xs transition-colors cursor-pointer',
              isPlaying
                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text-primary)]'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]',
              isCollapsed && 'justify-center px-0'
            )}
          >
            <Headphones
              size={14}
              className={cn('shrink-0', isPlaying ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]')}
            />
            {!isCollapsed && (
              <>
                <span className="truncate flex-1 text-left">{station.name}</span>
                {isPlaying ? (
                  <Pause size={12} className="text-[var(--accent)] shrink-0" />
                ) : (
                  <Play size={12} className="text-[var(--text-muted)] shrink-0" />
                )}
              </>
            )}
          </button>

          {!isCollapsed && (
            <UserProfile syncStatus={syncStatus} onOpenSettings={onOpenSettings} />
          )}

          {/* One-click Moleskine Paper / Obsidian Dark theme switcher */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Включить светлую тему «Бумага Moleskine»' : 'Включить тёмную тему'}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer group',
              isCollapsed && 'justify-center px-0'
            )}
          >
            {theme === 'dark' ? (
              <BookOpen size={16} className="group-hover:text-[var(--accent)] transition-colors shrink-0" />
            ) : (
              <Moon size={16} className="group-hover:text-[var(--accent)] transition-colors shrink-0" />
            )}
            {!isCollapsed && (
              <span className="truncate">
                {theme === 'dark' ? 'Бумага Moleskine' : 'Тёмная тема'}
              </span>
            )}
          </button>

          <button
            onClick={onOpenSettings}
            title="Настройки"
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer group',
              isCollapsed && 'justify-center px-0'
            )}
          >
            <Settings size={16} className="group-hover:text-[var(--accent)] transition-colors shrink-0" />
            {!isCollapsed && <span>Настройки</span>}
          </button>
        </div>
      </aside>

      {/* Mobile & Narrow Split View Bottom Navigation Bar (in-flow so it never overlaps content) */}
      <nav className="md:hidden order-last shrink-0 w-full bg-[var(--bg-sidebar)] border-t border-[var(--border-subtle)] z-30 pb-[env(safe-area-inset-bottom)]">
        <div className="h-[58px] flex items-center justify-around px-2">
          <button
            onClick={() => setView('board')}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg text-[10px] transition-colors cursor-pointer',
              currentView === 'board' ? 'text-[var(--accent)] font-medium' : 'text-[var(--text-secondary)]'
            )}
          >
            <Calendar size={18} />
            <span>Сегодня</span>
          </button>

          <button
            onClick={() => setView('dashboard')}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg text-[10px] transition-colors cursor-pointer',
              currentView === 'dashboard' ? 'text-[var(--accent)] font-medium' : 'text-[var(--text-secondary)]'
            )}
          >
            <LayoutDashboard size={18} />
            <span>Дашборд</span>
          </button>

          <button
            onClick={onToggleInbox}
            className="relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg text-[10px] text-[var(--text-secondary)] active:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <Inbox size={18} />
            <span>Инбокс</span>
            {inboxCount > 0 && (
              <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--accent)] text-white dark:text-[#041416] text-[9px] font-bold flex items-center justify-center tabular-nums">
                {inboxCount > 9 ? '9+' : inboxCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setView('archive')}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg text-[10px] transition-colors cursor-pointer',
              currentView === 'archive' ? 'text-[var(--accent)] font-medium' : 'text-[var(--text-secondary)]'
            )}
          >
            <Archive size={18} />
            <span>Архив</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg text-[10px] text-[var(--text-secondary)] active:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <Settings size={18} />
            <span>Меню</span>
          </button>
        </div>
      </nav>
    </>
  );
}
