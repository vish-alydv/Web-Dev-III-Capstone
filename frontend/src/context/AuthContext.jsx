import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, getStoredAuth, setStoredAuth } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [loading, setLoading] = useState(Boolean(getStoredAuth()?.accessToken));

  const syncMe = useCallback(async () => {
    const stored = getStoredAuth();
    if (!stored?.accessToken) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch('/api/auth/me');
      const next = {
        ...stored,
        user: data.user,
        providerProfile: data.providerProfile || null,
      };
      setStoredAuth(next);
      setAuth(next);
    } catch {
      setStoredAuth(null);
      setAuth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncMe();
  }, [syncMe]);

  const login = async (email, password) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const next = {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user,
      providerProfile: data.providerProfile || null,
    };
    setStoredAuth(next);
    setAuth(next);
    return next;
  };

  const register = async (payload) => {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const next = {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user,
      providerProfile: data.providerProfile || null,
    };
    setStoredAuth(next);
    setAuth(next);
    return next;
  };

  const logout = async () => {
    const stored = getStoredAuth();
    try {
      if (stored?.refreshToken) {
        await apiFetch('/api/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken: stored.refreshToken }),
        });
      }
    } catch {
      // ignore network error on logout
    } finally {
      setStoredAuth(null);
      setAuth(null);
    }
  };

  const updateProviderProfileState = (providerProfile) => {
    setAuth((prev) => {
      if (!prev) return prev;
      const next = { ...prev, providerProfile };
      setStoredAuth(next);
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user || null,
        providerProfile: auth?.providerProfile || null,
        isAuthenticated: Boolean(auth?.user),
        loading,
        login,
        register,
        logout,
        refreshUser: syncMe,
        updateProviderProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
