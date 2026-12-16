import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('learnhub_user')); }
    catch { return null; }
  });

  async function authenticate(endpoint, details) {
    const { data } = await api.post(`/auth/${endpoint}`, details);
    localStorage.setItem('learnhub_token', data.token);
    localStorage.setItem('learnhub_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('learnhub_token');
    localStorage.removeItem('learnhub_user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login: (details) => authenticate('login', details), register: (details) => authenticate('register', details), logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}