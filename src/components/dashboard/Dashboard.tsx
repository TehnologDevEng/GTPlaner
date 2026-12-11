import {
  Quote,
  Target,
  CheckCircle2,
  Circle,
  Zap,
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Clock,
  Volume2,
  Loader2,
  X,
  Flame,
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { AppTheme, Task } from '@/types';
import { FlipClock } from './FlipClock';
import { WeeklyActivityChart } from './WeeklyActivityChart';
import { ThemeToggle } from '../common/ThemeToggle';
import { useGlobalAudio, RADIO_STATIONS } from '@/context/AudioContext';
import { usePomodoro, POMODORO_DURATIONS, PomodoroMode } from '@/context/PomodoroContext';

const quotes = [
  { text: 'Секрет того, чтобы вырваться вперед, заключается в том, чтобы начать.', author: 'Марк Твен' },
  { text: 'Успех — это не окончательно, неудачи — это не фатально, значение имеет лишь мужество продолжать.', author: 'Уинстон Черчилль' },
  { text: 'Лучший способ предсказать будущее — создать его.', author: 'Питер Друкер' },
  { text: 'То, что не начато сегодня, не будет закончено завтра.', author: 'Иоганн Вольфганг фон Гете' },
  { text: 'Ваше время ограничено, не тратьте его, проживая чужую жизнь.', author: 'Стив Джобс' },
  { text: 'Единственный способ делать великие дела — любить то, что вы делаете.', author: 'Стив Джобс' },
  { text: 'То, что мы делаем сегодня, определяет то, кем мы станем завтра.', author: 'Марк Аврелий' },
  { text: 'Препятствие на пути становится самим путем.', author: 'Марк Аврелий' },
  { text: 'Сложнее всего начать действовать, все остальное зависит только от упорства.', author: 'Амелия Эрхарт' },
  { text: 'Не ждите. Время никогда не будет «идеальным».', author: 'Наполеон Хилл' },
  { text: 'Либо вы управляете днем, либо день управляет вами.', author: 'Джим Рон' },
  { text: 'Успех — это сумма небольших усилий, повторяющихся изо дня в день.', author: 'Роберт Коллиер' },
  { text: 'Дисциплина — это мост между целями и достижениями.', author: 'Джим Рон' },
  { text: 'Планы мало что значат, но планирование — это всё.', author: 'Уинстон Черчилль' },
];

interface Props {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onSelectTask: (task: Task) => void;
  theme: AppTheme;
  onChangeTheme: (next: AppTheme) => void;
}

export function Dashboard({ tasks, onToggleTask, onSelectTask, theme, onChangeTheme }: Props) {
  const [quote, setQuote] = useState(quotes[0]);
  const [clockTab, setClockTab] = useState<'clock' | 'pomodoro'>('clock');
  const [playerMode, setPlayerMode] = useState<'radio' | 'soundcloud'>('radio');

  const {
    isPlaying,
    isLoading,
    volume,
    station,
    error: audioError,
    togglePlay,
    setVolume,
    selectStation,
  } = useGlobalAudio();

  const {
    mode: pomoMode,
    secondsLeft,
    isRunning,
    focusedTask,
    completedSessions,
    setMode: setPomoMode,
    toggleRunning,
    resetTimer,
    startFocusOnTask,
    clearFocusedTask,
  } = usePomodoro();

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setQuote(quotes[randomIndex]);
  }, []);

  useEffect(() => {
    if (isRunning || focusedTask) {
      setClockTab('pomodoro');
    }
  }, [isRunning, focusedTask]);

  const rawDate = format(new Date(), 'EEEE, d MMMM', { locale: ru });
  const formattedDate = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);
  const hour = new Date().getHours();

  let greeting = 'Доброй ночи';
  if (hour >= 6 && hour < 12) greeting = 'Доброе утро';
  else if (hour >= 12 && hour < 18) greeting = 'Добрый день';
  else if (hour >= 18 && hour < 23) greeting = 'Добрый вечер';

  const boardTasks = tasks.filter((t) => t.columnId !== 'archive' && t.columnId !== 'inbox');
  const totalTasks = boardTasks.length;
  const completedTasks = boardTasks.filter((t) => t.checked).length;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const focusTasks = tasks.filter((t) => t.columnId === 'focus');
  const activeHabits = tasks.filter((t) => t.columnId === 'habits');
  const habitsDoneCount = activeHabits.filter((t) => t.checked).length;

  const pomoMins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const pomoSecs = String(secondsLeft % 60).padStart(2, '0');
  const totalPomoSeconds = POMODORO_DURATIONS[pomoMode].seconds;
  const pomoProgress = Math.round(((totalPomoSeconds - secondsLeft) / totalPomoSeconds) * 100);

  const cardClass =
    'bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(31,29,26,0.04)] dark:shadow-none';

  return (
    <div className="flex-1 min-h-0 w-full moleskine-canvas overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
      <div className="md:min-h-full w-full md:flex md:flex-col px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-10 sm:px-8 sm:pt-[calc(2.5rem+env(safe-area-inset-top))] sm:pb-12 lg:px-12">
        <div className="w-full max-w-[1040px] mx-auto md:my-auto space-y-5 sm:space-y-7">
          {/* Centered editorial header */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
            <div className="flex items-start justify-between gap-3 w-full sm:w-auto">
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 min-w-0">
                <h1 className="font-signature text-[42px] sm:text-[52px] leading-[1.2] pb-1 text-[var(--text-primary)] tracking-wide font-normal text-balance">
                  {greeting}
                </h1>
                <span className="text-[13px] text-[var(--text-secondary)] font-normal">
                  {formattedDate}
                </span>
              </div>
              <ThemeToggle theme={theme} onChangeTheme={onChangeTheme} className="md:hidden mt-1" />
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] tabular-nums">
              <span>
                Выполнено{' '}
                <strong className="text-[var(--text-primary)] font-medium">
                  {completedTasks}/{totalTasks}
                </strong>
              </span>
              {completedSessions > 0 && (
                <>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                  <span>
                    Фокус-сессий:{' '}
                    <strong className="text-[var(--accent)] font-medium">{completedSessions}</strong>
                  </span>
                </>
              )}
            </div>
          </header>

          {/* Row 1: Clock / Pomodoro + Productivity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            {/* Clock & Pomodoro Card */}
            <section className={`lg:col-span-7 ${cardClass} flex flex-col justify-between min-h-[248px]`}>
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="font-signature text-[23px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal">
                  {clockTab === 'clock' ? 'Текущее время' : 'Таймер фокуса'}
                </h2>
                <div className="flex bg-[var(--bg-well)] rounded-lg p-0.5 border border-[var(--border-subtle)]">
                  <button
                    onClick={() => setClockTab('clock')}
                    className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      clockTab === 'clock'
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.06)] dark:shadow-none'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Clock size={11} />
                    <span>Часы</span>
                  </button>
                  <button
                    onClick={() => setClockTab('pomodoro')}
                    className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      clockTab === 'pomodoro'
                        ? 'bg-[var(--bg-card)] text-[var(--accent)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.06)] dark:shadow-none'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Timer size={11} />
                    <span>Фокус</span>
                  </button>
                </div>
              </div>

              {clockTab === 'clock' ? (
                <div className="flex-1 flex items-center justify-center py-3">
                  <FlipClock />
                </div>
              ) : (
                <div className="flex flex-col justify-between flex-1 gap-4">
                  <div className="flex items-center gap-1.5 bg-[var(--bg-well)] p-1 rounded-lg border border-[var(--border-subtle)]">
                    {(['focus', 'shortBreak', 'longBreak'] as PomodoroMode[]).map((m) => (
                      <button
                        key={m}
                        onClick={() => setPomoMode(m)}
                        className={`flex-1 py-1.5 text-[11px] rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          pomoMode === m
                            ? 'bg-[var(--bg-card)] text-[var(--accent)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {POMODORO_DURATIONS[m].label}
                      </button>
                    ))}
                  </div>

                  <div className="text-center py-1">
                    <div className="text-5xl sm:text-6xl font-bold font-mono tabular-nums tracking-tight text-[var(--text-primary)] dark:text-[#00BCC5]">
                      {pomoMins}:{pomoSecs}
                    </div>
                    {focusedTask && (
                      <div className="mt-2.5 inline-flex items-center gap-2 max-w-full text-xs text-[var(--text-primary)]">
                        <Target size={12} className="text-[var(--accent)] shrink-0" />
                        <span className="truncate max-w-[260px] sm:max-w-[340px]">
                          {focusedTask.content}
                        </span>
                        <button
                          onClick={clearFocusedTask}
                          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
                          aria-label="Снять фокус с задачи"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="w-full h-1 bg-[var(--bg-well)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] transition-all duration-500"
                        style={{ width: `${pomoProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleRunning}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-medium bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg transition-colors cursor-pointer"
                      >
                        {isRunning ? <Pause size={13} /> : <Play size={13} />}
                        <span>{isRunning ? 'Пауза' : 'Старт'}</span>
                      </button>
                      <button
                        onClick={resetTimer}
                        className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-well)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
                        title="Сбросить таймер"
                        aria-label="Сбросить таймер"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Productivity Card */}
            <section className={`lg:col-span-5 ${cardClass} flex flex-col justify-between min-h-[248px]`}>
              <div>
                <h2 className="font-signature text-[23px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal flex items-center gap-2">
                  <Zap size={15} className="text-[var(--accent)] shrink-0" />
                  <span>Продуктивность</span>
                </h2>

                <div className="flex items-baseline gap-3 mt-5">
                  <span className="text-5xl sm:text-[54px] font-semibold text-[var(--text-primary)] tracking-tight tabular-nums leading-none">
                    {progress}%
                  </span>
                  <span className="text-sm text-[var(--text-secondary)]">выполнено сегодня</span>
                </div>

                <div className="w-full bg-[var(--bg-well)] h-2 rounded-full mt-5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-[#C87D55] to-[#A64B2A] dark:from-[#C84638] dark:via-[#D07638] dark:to-[#00BCC5]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-5 mt-5 border-t border-[var(--border-subtle)] tabular-nums">
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Задачи</p>
                  <p className="text-base font-semibold text-[var(--text-primary)] mt-0.5">
                    {completedTasks}
                    <span className="text-[var(--text-muted)] font-normal">/{totalTasks}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                    <Flame size={11} className="text-[var(--warning)]" />
                    <span>Привычки</span>
                  </p>
                  <p className="text-base font-semibold text-[var(--text-primary)] mt-0.5">
                    {habitsDoneCount}
                    <span className="text-[var(--text-muted)] font-normal">/{activeHabits.length}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Фокус</p>
                  <p className="text-base font-semibold text-[var(--accent)] mt-0.5">
                    {completedSessions}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Row 2: Main Focus List (Clean hairline-divided rows, no nested boxes) */}
          <section className={cardClass}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-signature text-[23px] leading-[1.35] pb-1 text-[var(--text-primary)] tracking-wide font-normal flex items-center gap-2">
                <Target size={15} className="text-[var(--accent)] shrink-0" />
                <span>Главный фокус</span>
              </h2>
              {focusTasks.length > 0 && (
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {focusTasks.filter((t) => t.checked).length} из {focusTasks.length}
                </span>
              )}
            </div>

            {focusTasks.length === 0 ? (
              <div className="py-4 flex items-center gap-3 text-[var(--text-secondary)]">
                <CheckCircle2 size={18} className="text-[var(--accent)] shrink-0" />
                <p className="text-sm">
                  Задач в «Главном фокусе» пока нет — добавьте их на доске «Сегодня».
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {focusTasks.map((task) => {
                  const isFocusedNow = focusedTask?.id === task.id && isRunning;
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 -mx-2 px-2 rounded-xl hover:bg-[var(--bg-card-hover)] transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors shrink-0 cursor-pointer"
                          aria-label="Отметить задачу"
                        >
                          {task.checked ? (
                            <CheckCircle2 size={18} className="text-[var(--accent)]" />
                          ) : (
                            <Circle size={18} strokeWidth={2} />
                          )}
                        </button>
                        <button
                          onClick={() => onSelectTask(task)}
                          className={`text-left text-[14px] font-medium tracking-tight leading-snug whitespace-pre-wrap break-words cursor-pointer ${
                            task.checked
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)] hover:text-[var(--accent)]'
                          }`}
                        >
                          {task.content}
                        </button>
                      </div>

                      {!task.checked && (
                        <button
                          onClick={() => {
                            startFocusOnTask({ id: task.id, content: task.content });
                            setClockTab('pomodoro');
                          }}
                          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            isFocusedNow
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-[var(--bg-elevated)] hover:bg-[var(--bg-well)] text-[var(--accent)] border border-[var(--border-subtle)]'
                          }`}
                        >
                          <Timer size={12} />
                          <span>{isFocusedNow ? 'В фокусе' : 'Фокус 25м'}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Row 3: Weekly Activity Chart */}
          <WeeklyActivityChart tasks={tasks} />

          {/* Row 4: Lo-Fi Focus Player + Editorial Quote */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
            {/* Persistent Lo-Fi Player Card */}
            <section className={`${cardClass} flex flex-col justify-between min-h-[224px]`}>
              <div className="flex items-center justify-between gap-3 mb-5">
                <h2 className="font-signature text-[23px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal flex items-center gap-2">
                  <Headphones size={15} className="text-[var(--accent)] shrink-0" />
                  <span>Lo-Fi Фокус</span>
                </h2>
                <div className="flex bg-[var(--bg-well)] rounded-lg p-0.5 border border-[var(--border-subtle)]">
                  <button
                    onClick={() => setPlayerMode('radio')}
                    className={`text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      playerMode === 'radio'
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Радио
                  </button>
                  <button
                    onClick={() => setPlayerMode('soundcloud')}
                    className={`text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      playerMode === 'soundcloud'
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(31,29,26,0.05)] dark:shadow-none'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    SoundCloud
                  </button>
                </div>
              </div>

              {playerMode === 'radio' ? (
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      onClick={togglePlay}
                      className="w-11 h-11 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-md cursor-pointer"
                      aria-label={isPlaying ? 'Пауза' : 'Играть радио'}
                    >
                      {isLoading ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : isPlaying ? (
                        <Pause size={18} />
                      ) : (
                        <Play size={18} className="ml-0.5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <h3 className="text-[var(--text-primary)] font-medium text-sm truncate">
                        {station.name}
                      </h3>
                      <p className="text-[var(--text-secondary)] text-xs truncate mt-0.5">
                        {isPlaying ? 'Играет в фоне на всех вкладках' : station.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Station switcher */}
                  <div className="flex items-center gap-1.5">
                    {RADIO_STATIONS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => selectStation(s.id)}
                        className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] border transition-colors cursor-pointer truncate ${
                          station.id === s.id
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)] font-medium'
                            : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>

                  {/* Volume control */}
                  <div className="flex items-center gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                    <Volume2 size={14} className="text-[var(--text-muted)] shrink-0" />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="flex-1 accent-[var(--accent)] h-1 bg-[var(--bg-well)] rounded-lg cursor-pointer"
                      aria-label="Громкость радио"
                    />
                    <span className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)] w-8 text-right">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>

                  {audioError && (
                    <p className="text-[11px] text-[var(--warning)]">{audioError}</p>
                  )}
                </div>
              ) : (
                <div className="flex-1 rounded-xl overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex">
                  <iframe
                    width="100%"
                    height="100%"
                    scrolling="no"
                    frameBorder="no"
                    allow="autoplay"
                    src={`https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/chillhopdotcom&color=${theme === 'dark' ? '%2300BCC5' : '%23A64B2A'}&auto_play=false&hide_related=false&show_comments=false&show_user=false&show_reposts=false&show_teaser=true&visual=true`}
                    className="flex-1 min-h-[164px]"
                    title="SoundCloud Chillhop Player"
                  />
                </div>
              )}
            </section>

            {/* Quote Card */}
            <section className={`${cardClass} relative overflow-hidden flex flex-col justify-between min-h-[224px]`}>
              <Quote
                size={104}
                className="absolute -top-3 -right-3 text-[var(--border-subtle)] dark:text-[#1D1D21] opacity-70 dark:opacity-55 rotate-12 pointer-events-none"
                aria-hidden="true"
              />
              <h2 className="font-signature text-[23px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal relative z-10">
                Цитата дня
              </h2>
              <blockquote className="text-[17px] sm:text-[19px] font-medium text-[var(--text-primary)] leading-relaxed relative z-10 my-4 text-balance">
                «{quote.text}»
              </blockquote>
              <p className="font-signature text-[28px] leading-[1.3] pb-0.5 text-[var(--accent)] relative z-10 text-right pr-1">
                — {quote.author}
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
