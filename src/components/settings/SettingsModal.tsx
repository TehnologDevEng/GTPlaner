import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  X,
  Cloud,
  LogOut,
  Loader2,
  Archive,
  Trash2,
  Keyboard,
  RefreshCw,
  Smartphone,
  ShieldCheck,
  ExternalLink,
  AlertTriangle,
  Copy,
  Check,
  Activity,
  Download,
  Palette,
} from 'lucide-react';
import { AppTheme, CustomColumnTitles, SyncDiagnosticsResult, Task } from '@/types';
import {
  getAuthErrorMessage,
  getFirebaseConsoleUrl,
  isInsideIframe,
  runSyncDiagnostic,
} from '../../lib/firebase';
import { format } from 'date-fns';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  lastSyncError?: string | null;
  lastSyncedAt?: number | null;
  tasks: Task[];
  customColumnTitles: CustomColumnTitles;
  theme: AppTheme;
  onChangeTheme: (next: AppTheme) => void;
  onArchiveCompleted: () => void;
  onClearArchive: (olderThanDays?: number) => void;
  onForceSync: () => Promise<void>;
}

export const SettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  syncStatus,
  lastSyncError,
  lastSyncedAt,
  tasks,
  customColumnTitles,
  theme,
  onChangeTheme,
  onArchiveCompleted,
  onClearArchive,
  onForceSync,
}) => {
  const { user, signIn, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'sync' | 'archive' | 'shortcuts'>('sync');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<{
    title: string;
    message: string;
    code?: string;
    isIframe?: boolean;
  } | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [isSyncingManual, setIsSyncingManual] = useState(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);
  const [isTestingSync, setIsTestingSync] = useState(false);
  const [diagResult, setDiagResult] = useState<SyncDiagnosticsResult | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [backupSaved, setBackupSaved] = useState(false);

  const inIframe = isInsideIframe();

  if (!isOpen) return null;

  const completedOnBoardCount = tasks.filter(
    (t) => t.checked && t.columnId !== 'archive' && t.columnId !== 'habits'
  ).length;
  const inArchiveCount = tasks.filter((t) => t.columnId === 'archive').length;

  const handleRunDiagnostic = async () => {
    if (!user) return;
    setIsTestingSync(true);
    setDiagResult(null);
    try {
      const res = await runSyncDiagnostic(user.uid);
      setDiagResult(res);
    } finally {
      setIsTestingSync(false);
    }
  };

  const handleManualSync = async () => {
    setIsSyncingManual(true);
    setSyncSuccessMessage(null);
    try {
      await onForceSync();
      setSyncSuccessMessage('Все данные успешно сохранены в облаке!');
      setTimeout(() => setSyncSuccessMessage(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncingManual(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signIn();
    } catch (e: unknown) {
      const parsed = getAuthErrorMessage(e);
      setAuthError(parsed);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCopyDomain = () => {
    navigator.clipboard.writeText(window.location.hostname);
    setCopiedDomain(true);
    setTimeout(() => setCopiedDomain(false), 2000);
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'MYPlaner',
      version: 1,
      exportedAt: new Date().toISOString(),
      theme,
      customColumnTitles,
      tasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `myplaner-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupSaved(true);
    setTimeout(() => setBackupSaved(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] bg-black/65 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="flex items-baseline gap-2 text-[var(--text-primary)]">
              <span className="font-signature text-[28px] leading-[1.3] pb-0.5 tracking-wide font-normal">
                Настройки
              </span>
              <span className="font-signature text-[26px] leading-[1.3] pb-0.5 tracking-wide font-normal">
                <span className="text-[var(--accent)]">MY</span>Planer
              </span>
            </h2>
            {user && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-[var(--success)] border border-emerald-500/25 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
                Google подключен
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors cursor-pointer"
            aria-label="Закрыть настройки"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="px-5 sm:px-6 pt-2 flex gap-2 border-b border-[var(--border-subtle)] overflow-x-auto">
          <button
            onClick={() => setActiveTab('sync')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'sync'
                ? 'border-[var(--accent)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Cloud size={14} />
            <span>Тема и облако</span>
          </button>
          <button
            onClick={() => setActiveTab('archive')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'archive'
                ? 'border-[var(--accent)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Archive size={14} />
            <span>Архив и бэкап</span>
            {completedOnBoardCount > 0 && (
              <span className="px-1.5 py-0.2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-[10px] tabular-nums">
                {completedOnBoardCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'shortcuts'
                ? 'border-[var(--accent)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Keyboard size={14} />
            <span>Клавиши</span>
          </button>
        </div>

        {/* Tab content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'sync' && (
            <div className="space-y-5">
              {/* Theme Picker: Warm Moleskine Paper vs Obsidian Dark */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5">
                  <Palette size={13} className="text-[var(--accent)]" />
                  <span>Оформление</span>
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {/* Light Paper + Terracotta card */}
                  <button
                    type="button"
                    onClick={() => onChangeTheme('paper')}
                    className={`group p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      theme === 'paper'
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-border)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {/* Tactile miniature warm paper + terracotta preview */}
                    <div
                      className="h-14 rounded-lg border border-[#DFD7C7] mb-2.5 p-2 flex flex-col justify-between overflow-hidden"
                      style={{
                        backgroundColor: '#F4EFE6',
                        backgroundImage: 'radial-gradient(rgba(31,29,26,0.12) 1px, transparent 1px)',
                        backgroundSize: '8px 8px',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-1.5 w-10 rounded-full bg-[#1F1D1A]/75" />
                        <span className="h-1.5 w-4 rounded-full bg-[#A64B2A]" />
                      </div>
                      <div className="bg-[#FAF7F0] border border-[#DFD7C7] rounded px-1.5 py-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#A64B2A]" />
                        <span className="h-1.5 flex-1 rounded-full bg-[#1F1D1A]/25" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-signature text-[22px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal">
                        Светлая
                      </span>
                      {theme === 'paper' && <Check size={14} className="text-[var(--accent)] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                      Тёплая бумага и терракота
                    </p>
                  </button>

                  {/* Obsidian Dark + Linear Turquoise card */}
                  <button
                    type="button"
                    onClick={() => onChangeTheme('dark')}
                    className={`group p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      theme === 'dark'
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-border)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {/* Miniature Obsidian dark preview */}
                    <div className="h-14 rounded-lg border border-[#242429] bg-[#000000] mb-2.5 p-2 flex flex-col justify-between overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="h-1.5 w-10 rounded-full bg-[#F7F8F8]/75" />
                        <span className="h-1.5 w-4 rounded-full bg-[#00BCC5]" />
                      </div>
                      <div className="bg-[#121214] border border-[#242429] rounded px-1.5 py-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#00BCC5]" />
                        <span className="h-1.5 flex-1 rounded-full bg-[#F7F8F8]/25" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-signature text-[22px] leading-[1.35] pb-0.5 text-[var(--text-primary)] tracking-wide font-normal">
                        Тёмная
                      </span>
                      {theme === 'dark' && <Check size={14} className="text-[var(--accent)] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                      Обсидиан и бирюза
                    </p>
                  </button>
                </div>
              </div>

              {/* Iframe advice banner if user not yet signed in */}
              {!user && inIframe && (
                <div className="p-3 bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xl flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[var(--accent)]">
                      Окно предпросмотра (iframe)
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      Браузеры блокируют окна авторизации Google внутри фреймов. Для быстрого и безошибочного входа откройте планер в отдельной вкладке:
                    </p>
                  </div>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-xs font-medium shadow-sm transition-all cursor-pointer no-underline"
                  >
                    <ExternalLink size={13} />
                    <span>Открыть во вкладке</span>
                  </a>
                </div>
              )}

              {/* Account card */}
              <div className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Avatar"
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-[var(--accent-border)] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[var(--bg-card)] text-[var(--accent)] flex items-center justify-center font-semibold text-base border border-[var(--border-strong)] shrink-0">
                        {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'G'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {user ? user.displayName || 'Google-пользователь' : 'Гостевой режим (офлайн)'}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {user ? user.email : 'Войдите для синхронизации с iPad, телефоном и ПК'}
                      </p>
                    </div>
                  </div>

                  {user ? (
                    <button
                      onClick={signOut}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--danger)] hover:bg-[var(--danger-soft)] border border-[var(--danger)]/30 rounded-lg transition-colors cursor-pointer"
                    >
                      <LogOut size={13} />
                      <span>Выйти</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSignIn}
                      disabled={isSigningIn}
                      className="shrink-0 flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] active:scale-[0.98] rounded-lg transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      {isSigningIn ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                          <path
                            fill="#FFFFFF"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#FFFFFF"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FFFFFF"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#FFFFFF"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                      )}
                      <span>Войти через Google</span>
                    </button>
                  )}
                </div>

                {/* Detailed Error Diagnostic Card */}
                {authError && (
                  <div className="p-4 bg-[var(--danger-soft)] border border-[var(--danger)]/35 rounded-xl space-y-3 animate-in fade-in duration-150">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle size={18} className="text-[var(--warning)] shrink-0 mt-0.5" />
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                            {authError.code === 'auth/unauthorized-domain'
                              ? 'Требуется добавить домен в Firebase Console'
                              : authError.title}
                          </h4>
                          {authError.code && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[var(--bg-card)] text-[var(--danger)] rounded border border-[var(--danger)]/30">
                              {authError.code}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {authError.message}
                        </p>
                      </div>
                    </div>

                    {authError.code === 'auth/unauthorized-domain' ? (
                      <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-3">
                        <div className="p-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg space-y-2 text-xs">
                          <p className="text-[var(--text-primary)] font-medium">
                            Как включить вход для домена (3 шага):
                          </p>
                          <ol className="list-decimal list-inside space-y-1.5 text-[var(--text-secondary)] text-[11px] leading-relaxed">
                            <li>
                              Скопируйте ваш домен:
                              <div className="mt-1 flex items-center gap-2">
                                <span className="font-mono bg-[var(--bg-well)] text-[var(--accent)] px-2 py-1 rounded border border-[var(--border-subtle)]">
                                  {window.location.hostname}
                                </span>
                                <button
                                  type="button"
                                  onClick={handleCopyDomain}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-[var(--bg-elevated)] hover:bg-[var(--bg-well)] text-[var(--text-primary)] rounded border border-[var(--border-strong)] text-[11px] transition-colors cursor-pointer"
                                >
                                  {copiedDomain ? (
                                    <Check size={12} className="text-[var(--success)]" />
                                  ) : (
                                    <Copy size={12} />
                                  )}
                                  <span>{copiedDomain ? 'Скопировано!' : 'Скопировать'}</span>
                                </button>
                              </div>
                            </li>
                            <li className="pt-1">
                              Откройте настройки авторизации в Firebase Console:
                              <div className="mt-1">
                                <a
                                  href={getFirebaseConsoleUrl()}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-md font-medium text-xs shadow-sm transition-colors"
                                >
                                  <ExternalLink size={13} />
                                  <span>Открыть Firebase Console (Authorized domains)</span>
                                </a>
                              </div>
                            </li>
                            <li className="pt-1">
                              В блоке <strong className="text-[var(--text-primary)]">Authorized domains</strong> нажмите{' '}
                              <strong className="text-[var(--text-primary)]">Add domain</strong>, вставьте{' '}
                              <span className="font-mono text-[var(--accent)]">{window.location.hostname}</span> и нажмите{' '}
                              <strong className="text-[var(--text-primary)]">Done</strong>.
                            </li>
                          </ol>
                        </div>

                        <div className="flex items-center justify-between pt-1 text-[11px] text-[var(--text-secondary)]">
                          <span>После сохранения нажмите кнопку входа повторно:</span>
                          <button
                            type="button"
                            onClick={handleSignIn}
                            disabled={isSigningIn}
                            className="flex items-center gap-1.5 px-3 py-1 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded-md transition-colors cursor-pointer"
                          >
                            <RefreshCw size={11} className={isSigningIn ? 'animate-spin text-[var(--accent)]' : ''} />
                            <span>Повторить вход</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
                        {inIframe && (
                          <a
                            href={typeof window !== 'undefined' ? window.location.href : '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-xs font-medium transition-colors shadow-sm cursor-pointer no-underline"
                          >
                            <ExternalLink size={13} />
                            <span>Открыть в новой вкладке</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={handleSignIn}
                          disabled={isSigningIn}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        >
                          <RefreshCw size={12} className={isSigningIn ? 'animate-spin text-[var(--accent)]' : ''} />
                          <span>Повторить вход</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {user && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--text-secondary)]">Статус:</span>
                        {syncStatus === 'syncing' ? (
                          <span className="text-[var(--accent)] flex items-center gap-1 font-medium">
                            <Loader2 size={12} className="animate-spin" /> Синхронизируется...
                          </span>
                        ) : syncStatus === 'synced' ? (
                          <span className="text-[var(--success)] flex items-center gap-1.5 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
                            <span>В сети</span>
                            {lastSyncedAt && (
                              <span className="text-[var(--text-muted)] font-normal tabular-nums">
                                · {format(new Date(lastSyncedAt), 'HH:mm:ss')}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-[var(--warning)]">Офлайн / ожидание сети</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={handleRunDiagnostic}
                          disabled={isTestingSync}
                          className="flex items-center gap-1.5 text-xs text-[var(--accent)] hover:opacity-90 bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2.5 py-1 rounded-md transition-opacity cursor-pointer"
                        >
                          <Activity size={12} className={isTestingSync ? 'animate-pulse' : ''} />
                          <span>{isTestingSync ? 'Проверка...' : 'Тест связи'}</span>
                        </button>
                        <button
                          onClick={handleManualSync}
                          disabled={isSyncingManual}
                          className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        >
                          <RefreshCw size={12} className={isSyncingManual ? 'animate-spin text-[var(--accent)]' : ''} />
                          <span>Синхронизировать</span>
                        </button>
                      </div>
                    </div>

                    {lastSyncError && (
                      <div className="p-2.5 bg-[var(--danger-soft)] border border-[var(--danger)]/35 rounded-lg text-[11px] text-[var(--danger)] break-words">
                        Ошибка синхронизации: {lastSyncError}
                      </div>
                    )}

                    {diagResult && (
                      <div
                        className={`p-2.5 rounded-lg border text-[11px] space-y-1 ${
                          diagResult.ok
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--success)]'
                            : 'bg-[var(--danger-soft)] border-[var(--danger)]/35 text-[var(--danger)]'
                        }`}
                      >
                        <div className="flex items-center justify-between font-medium">
                          <span>
                            {diagResult.ok
                              ? 'Тест пройден: запись и чтение с сервера работают'
                              : 'Тест не пройден'}
                          </span>
                          <span className="font-mono tabular-nums">{diagResult.latencyMs} мс</span>
                        </div>
                        {diagResult.error && (
                          <p className="opacity-90 break-words">{diagResult.error}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {syncSuccessMessage && (
                  <p className="text-xs text-[var(--success)] bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-md">
                    {syncSuccessMessage}
                  </p>
                )}
              </div>

              {/* How it works */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Как работает синхронизация
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                      <Smartphone size={14} className="text-[var(--accent)]" />
                      <span>iPad, Телефон и ПК</span>
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                      Войдите под одним Google-аккаунтом на iPad и телефоне — задачи и выбранная тема обновляются мгновенно на всех экранах.
                    </p>
                  </div>

                  <div className="p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                      <ShieldCheck size={14} className="text-[var(--accent)]" />
                      <span>Безопасность</span>
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                      Задачи хранятся в защищенной базе Google Firestore и изолированы по вашему персональному User ID.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'archive' && (
            <div className="space-y-4">
              {/* JSON Backup Export */}
              <div className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-medium text-[var(--text-primary)]">
                      Резервная копия данных (JSON)
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Скачайте все задачи, привычки, заметки и архив одним файлом.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--accent)] bg-[var(--accent-soft)] hover:opacity-90 border border-[var(--accent-border)] rounded-lg transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    {backupSaved ? <Check size={14} /> : <Download size={14} />}
                    <span>{backupSaved ? 'Файл сохранён' : 'Скачать JSON'}</span>
                  </button>
                </div>
              </div>

              {/* Manual archive completed */}
              <div className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-medium text-[var(--text-primary)]">
                      Архивация выполненных задач
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      На доске сейчас{' '}
                      <span className="text-[var(--text-primary)] font-semibold tabular-nums">
                        {completedOnBoardCount}
                      </span>{' '}
                      завершенных задач.
                    </p>
                  </div>
                  <button
                    onClick={onArchiveCompleted}
                    disabled={completedOnBoardCount === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 rounded-lg transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    <Archive size={14} />
                    <span>Перенести в архив сейчас</span>
                  </button>
                </div>
                <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)] pt-2">
                  При наступлении нового дня выполненные задачи автоматически перемещаются в Архив с сохранением исходной категории и даты.
                </p>
              </div>

              {/* Clear archive */}
              <div className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-medium text-[var(--text-primary)]">Очистить архив</h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Всего в архиве хранится:{' '}
                      <span className="text-[var(--text-primary)] font-semibold tabular-nums">
                        {inArchiveCount}
                      </span>{' '}
                      задач
                    </p>
                  </div>

                  {confirmClear ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onClearArchive();
                          setConfirmClear(false);
                        }}
                        className="px-2.5 py-1 text-xs text-[var(--danger)] bg-[var(--danger-soft)] border border-[var(--danger)]/35 rounded-lg cursor-pointer"
                      >
                        Да, удалить все
                      </button>
                      <button
                        onClick={() => setConfirmClear(false)}
                        className="px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmClear(true)}
                      disabled={inArchiveCount === 0}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] border border-[var(--border-strong)] rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 size={13} />
                      <span>Очистить весь архив</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                Быстрые сочетания клавиш
              </h4>
              <div className="space-y-2">
                <div className="p-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between">
                  <span className="text-xs text-[var(--text-primary)]">Открыть Командное меню</span>
                  <div className="flex items-center gap-1">
                    <kbd className="px-2 py-0.5 bg-[var(--bg-card)] border border-[var(--border-strong)] rounded text-[11px] text-[var(--text-secondary)]">
                      ⌘
                    </kbd>
                    <kbd className="px-2 py-0.5 bg-[var(--bg-card)] border border-[var(--border-strong)] rounded text-[11px] text-[var(--text-secondary)]">
                      K
                    </kbd>
                  </div>
                </div>

                <div className="p-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between">
                  <span className="text-xs text-[var(--text-primary)]">Открыть / скрыть Инбокс</span>
                  <kbd className="px-2 py-0.5 bg-[var(--bg-card)] border border-[var(--border-strong)] rounded text-[11px] text-[var(--text-secondary)]">
                    I
                  </kbd>
                </div>

                <div className="p-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between">
                  <span className="text-xs text-[var(--text-primary)]">Закрыть любое окно</span>
                  <kbd className="px-2 py-0.5 bg-[var(--bg-card)] border border-[var(--border-strong)] rounded text-[11px] text-[var(--text-secondary)]">
                    Esc
                  </kbd>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-[var(--bg-sidebar)] border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5">
            {inIframe && (
              <span className="text-[var(--warning)]">
                Совет: для лучшей работы на iPad откройте в Safari на весь экран
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors border border-[var(--border-strong)] cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
