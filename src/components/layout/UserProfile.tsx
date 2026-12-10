import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Cloud, Loader2 } from 'lucide-react';

interface Props {
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  onOpenSettings: () => void;
}

export const UserProfile: React.FC<Props> = ({ syncStatus, onOpenSettings }) => {
  const { user, loading } = useAuth();

  // Keep sidebar minimal when signed out — Google Sign-In lives inside Settings
  if (loading || !user) {
    return null;
  }

  return (
    <button
      onClick={onOpenSettings}
      className="w-full p-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl flex items-center justify-between gap-2 transition-all text-left group cursor-pointer"
      title="Управление синхронизацией и аккаунтом"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'User'}
            className="w-7 h-7 rounded-full object-cover ring-1 ring-[var(--accent-border)] shrink-0"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-[var(--bg-well)] text-[var(--accent)] flex items-center justify-center text-xs font-semibold shrink-0 border border-[var(--border-strong)]">
            {(user.displayName?.[0] || user.email?.[0] || 'U').toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-[var(--text-primary)] truncate leading-tight">
            {user.displayName || user.email}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            {syncStatus === 'syncing' ? (
              <>
                <Loader2 size={10} className="text-[var(--accent)] animate-spin" />
                <span className="text-[10px] text-[var(--accent)]">Синхронизация...</span>
              </>
            ) : syncStatus === 'offline' ? (
              <span className="text-[10px] text-[var(--warning)]">Офлайн</span>
            ) : (
              <span className="text-[10px] text-[var(--text-secondary)]">Облако активно</span>
            )}
          </div>
        </div>
      </div>
      <Cloud size={14} className="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors shrink-0 mr-1" />
    </button>
  );
};
