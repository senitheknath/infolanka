import React, { useCallback, useEffect, useState } from 'react';
import { api, setOnUnauthorized, type ActorIdentity } from '../../api/client';
import { AuthContext, type AuthStatus } from './authContextStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ActorIdentity | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .authMe()
      .then((me) => {
        if (!active) return;
        setUser(me);
        setStatus('authenticated');
        setSessionExpired(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus('unauthenticated');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
      setStatus((prev) => {
        if (prev === 'authenticated') {
          setSessionExpired(true);
        }
        return 'unauthenticated';
      });
    });
    return () => setOnUnauthorized(null);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const loggedIn = await api.authLogin(username, password);
    setUser(loggedIn);
    setSessionExpired(false);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.authLogout();
    } catch {
      // Clear local auth state even if session already expired
    }
    setUser(null);
    setSessionExpired(false);
    setStatus('unauthenticated');
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, sessionExpired, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
