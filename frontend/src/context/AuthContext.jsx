import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AUTH_STORAGE_KEY } from '../config';
import { getMe } from '../api';

const AuthContext = createContext(null);

function readStored() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStored);
  // Role as the SERVER reports it. The stored user object is only a hint for
  // which id to send; this is the value the UI trusts.
  const [serverRole, setServerRole] = useState('anonymous');
  const [garages, setGarages] = useState([]);
  const [checking, setChecking] = useState(true);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const me = await getMe();
      if (me.signed_in) {
        setServerRole(me.role);
        setGarages(me.garages || []);
      } else {
        setServerRole('anonymous');
        setGarages([]);
        // The stored id is stale or unknown to the server - clear it.
        if (readStored()) {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          setUser(null);
        }
      }
    } catch {
      // API unreachable. Keep the stored user so the UI can explain itself,
      // but claim no role, since nothing is confirmed.
      setServerRole('anonymous');
      setGarages([]);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh, user?.user_id]);

  const signIn = useCallback((demoUser) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setServerRole('anonymous');
    setGarages([]);
  }, []);

  const value = {
    user,
    role: serverRole,
    garages,
    checking,
    isSignedIn: serverRole !== 'anonymous',
    isOwner: serverRole === 'owner',
    isEmployee: serverRole === 'employee',
    signIn,
    signOut,
    refresh
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
