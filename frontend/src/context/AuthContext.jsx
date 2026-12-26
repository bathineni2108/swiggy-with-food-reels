import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { AuthContext } from './useAuth.js';

export function AuthProvider({ children }) {
  const [role, setRole] = useState(null); // 'user' | 'foodpartner' | null
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((data) => {
    if (data?.role === 'user' && data.user) {
      setRole('user');
      setAccount(data.user);
    } else if (data?.role === 'foodpartner' && data.foodpartner) {
      setRole('foodpartner');
      setAccount(data.foodpartner);
    } else {
      setRole(null);
      setAccount(null);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const data = await api.getSession();
      applySession(data);
    } catch {
      setRole(null);
      setAccount(null);
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    let active = true;
    api
      .getSession()
      .then((data) => {
        if (active) applySession(data);
      })
      .catch(() => {
        if (active) {
          setRole(null);
          setAccount(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applySession]);

  const registerUser = useCallback(async (payload) => {
    const data = await api.registerUser(payload);
    setRole('user');
    setAccount(data.user);
    return data;
  }, []);

  const loginUser = useCallback(async (payload) => {
    const data = await api.loginUser(payload);
    setRole('user');
    setAccount(data.user);
    return data;
  }, []);

  const registerPartner = useCallback(async (payload) => {
    const data = await api.registerPartner(payload);
    setRole('foodpartner');
    setAccount(data.foodpartner);
    return data;
  }, []);

  const loginPartner = useCallback(async (payload) => {
    const data = await api.loginPartner(payload);
    setRole('foodpartner');
    setAccount(data.foodpartner);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (role === 'foodpartner') {
        await api.logoutPartner();
      } else {
        await api.logoutUser();
      }
    } finally {
      setRole(null);
      setAccount(null);
    }
  }, [role]);

  const value = {
    role,
    account,
    loading,
    isAuthenticated: Boolean(role && account),
    isUser: role === 'user',
    isPartner: role === 'foodpartner',
    registerUser,
    loginUser,
    registerPartner,
    loginPartner,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
