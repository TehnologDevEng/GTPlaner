import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { AppTheme } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  theme: AppTheme;
  onChangeTheme: (next: AppTheme) => void;
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<Props> = ({
  theme,
  onChangeTheme,
  compact = false,
  className,
}) => {
  if (compact) {
    const isDark = theme === 'dark';
    return (
      <button
        type="button"
        onClick={() => onChangeTheme(isDark ? 'paper' : 'dark')}
        title={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
        aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
        className={cn(
          'w-9 h-9 rounded-lg flex items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0',
          className
        )}
      >
        {isDark ? (
          <Moon size={15} className="text-[#00BCC5]" />
        ) : (
          <Sun size={15} className="text-[#A66A38]" />
        )}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Переключатель темы"
      className={cn(
        'inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)] shrink-0',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChangeTheme('paper')}
        title="Светлая тема"
        aria-label="Светлая тема"
        aria-pressed={theme === 'paper'}
        className={cn(
          'w-7 h-7 rounded-md flex items-center justify-center transition-all duration-150 cursor-pointer',
          theme === 'paper'
            ? 'bg-[var(--bg-card)] text-[#A66A38] shadow-[0_1px_2px_rgba(31,29,26,0.08)]'
            : 'text-[var(--text-muted)] hover:text-[#B88454]'
        )}
      >
        <Sun size={14} strokeWidth={2.1} />
      </button>

      <button
        type="button"
        onClick={() => onChangeTheme('dark')}
        title="Тёмная тема"
        aria-label="Тёмная тема"
        aria-pressed={theme === 'dark'}
        className={cn(
          'w-7 h-7 rounded-md flex items-center justify-center transition-all duration-150 cursor-pointer',
          theme === 'dark'
            ? 'bg-[#1D1D22] text-[#00BCC5] shadow-xs'
            : 'text-[var(--text-muted)] hover:text-[#0099A1]'
        )}
      >
        <Moon size={14} strokeWidth={2.1} />
      </button>
    </div>
  );
};
