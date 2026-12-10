import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  auth,
  onAuthStateChanged,
  loginWithGoogle,
  loginWithGoogleRedirect,
  checkRedirectResult,
  isInsideIframe,
  logout,
} from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => null,
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const signingInRef = useRef(false);

  useEffect(() => {
    // 1. Check for incoming redirect result only when a redirect was explicitly started
    checkRedirectResult().catch(() => {});

    // 2. Listen to active auth state
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    if (signingInRef.current) return null;
    signingInRef.current = true;

    try {
      const u = await loginWithGoogle();
      return u;
    } catch (err: unknown) {
      const e = err as { code?: string };
      const inIframe = isInsideIframe();
      const isStandalone =
        typeof window !== 'undefined' &&
        (window.matchMedia?.('(display-mode: standalone)').matches ||
          (window.navigator as unknown as { standalone?: boolean })?.standalone === true);

      // Only fall back to redirect outside iframes when popups are blocked or in standalone iOS PWA
      if (!inIframe && (e?.code === 'auth/popup-blocked' || (isStandalone && e?.code !== 'auth/internal-error'))) {
        console.warn('Popup blocked or PWA standalone mode detected. Redirecting to Google Sign-In...');
        await loginWithGoogleRedirect();
        return null;
      }

      console.warn('Google sign-in did not complete:', e?.code || err);
      throw err;
    } finally {
      signingInRef.current = false;
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } catch (err) {
      console.warn('Failed to sign out:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn: handleSignIn,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
