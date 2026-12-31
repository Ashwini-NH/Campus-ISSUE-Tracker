import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/client.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'issue-tracker-token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  // "loading" stays true until we know whether a saved session is still valid.
  const [loading, setLoading] = useState(true);

  // On first load, check any saved token with the server so an expired session is cleared right away.
  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) {
      setLoading(false);
      return;
    }
    authApi
      .me(saved)
      .then((data) => {
        setToken(saved);
        setUser(data.user);
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const startSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    login: async (credentials) => startSession(await authApi.login(credentials)),
    register: async (values) => startSession(await authApi.register(values)),
    demoLogin: async () => startSession(await authApi.demo()),
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
