import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('travelblog_token'));
  const [loading, setLoading] = useState(true);

  // Initialize user from stored token
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('travelblog_token');
      if (storedToken) {
        try {
          const { data } = await authApi.getMe();
          setUser(data.user);
        } catch {
          localStorage.removeItem('travelblog_token');
          localStorage.removeItem('travelblog_user');
          setToken(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  // Listen for forced logout (401 from interceptor)
  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login({ email, password });
    localStorage.setItem('travelblog_token', data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}! 👋`);
    return data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const { data } = await authApi.register({ name, email, password });
    localStorage.setItem('travelblog_token', data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Account created! Welcome, ${data.user.name}! 🎉`);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch {}
    localStorage.removeItem('travelblog_token');
    localStorage.removeItem('travelblog_user');
    setUser(null);
    setToken(null);
    toast.success('Logged out successfully.');
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated: !!user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
