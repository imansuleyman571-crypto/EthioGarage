import { createContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, fetchProfile } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('vms_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('vms_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('vms_token');
    localStorage.removeItem('vms_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const profile = await fetchProfile();
        setUser(profile);
        localStorage.setItem('vms_user', JSON.stringify(profile));
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token, logout]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem('vms_token', data.token);
    localStorage.setItem('vms_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem('vms_token', data.token);
    localStorage.setItem('vms_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
