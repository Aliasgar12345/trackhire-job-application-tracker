import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import { AuthContext } from './auth-context.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;

    api
      .get('/auth/me')
      .then(({ data }) => {
        if (mounted) setUser(data.user);
      })
      .catch(() => {
        if (mounted) setUser(null);
      })
      .finally(() => {
        if (mounted) setInitializing(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(user?.preferences?.darkMode));
  }, [user?.preferences?.darkMode]);

  const login = async (payload) => {
    try {
      const { data } = await api.post('/auth/login', payload);
      localStorage.setItem('trackhire_token', data.token);
      setUser(data.user);
      toast.success('Welcome back');
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const register = async (payload) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('trackhire_token', data.token);
      setUser(data.user);
      toast.success('Account created');
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('trackhire_token');
    setUser(null);
    toast.success('Signed out');
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    return data.user;
  };

  const value = useMemo(
    () => ({ user, initializing, login, register, logout, setUser, refreshUser }),
    [user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
