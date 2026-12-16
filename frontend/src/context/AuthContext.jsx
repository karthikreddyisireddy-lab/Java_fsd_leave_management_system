import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));

  const refresh = () => api.get('/auth/me').then(({ data }) => setUser(data.user));

  useEffect(() => {
    if (localStorage.getItem('token')) refresh().catch(() => {}).finally(() => setLoading(false));
  }, []);

  // type is "login" or "register"
  const signIn = async (type, form) => {
    const { data } = await api.post(`/auth/${type}`, form);
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  return <AuthContext.Provider value={{ user, loading, signIn, logout, refresh }}>{children}</AuthContext.Provider>;
}
