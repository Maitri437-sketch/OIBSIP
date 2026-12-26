import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AUTH_TOKEN_KEY,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resendVerificationEmail,
  updateUserProfile,
} from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    try {
      return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  const persistToken = (nextToken) => {
    setToken(nextToken);
    try {
      if (nextToken) {
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
      } else {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await fetchCurrentUser();
      setUser(res.user);
      return res.user;
    } catch {
      persistToken('');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = async (payload) => {
    const res = await registerUser(payload);
    if (res.token) {
      persistToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const login = async (payload) => {
    const res = await loginUser(payload);
    if (res.token) {
      persistToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Always clear local session even if server unreachable
    }
    persistToken('');
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const res = await updateUserProfile(payload);
    if (res.user) setUser(res.user);
    return res;
  };

  const resendVerification = async () => resendVerificationEmail();

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        register,
        login,
        logout,
        refreshUser,
        updateProfile,
        resendVerification,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
