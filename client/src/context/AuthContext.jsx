import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

// Create a shared context for authentication data.
const AuthContext = createContext(null);

// Custom hook to access authentication context.
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the logged-in user when the application starts.
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  // Save the authentication token and user details after login or registration.
  const save = (data) => {
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) =>
    save((await api.post('/auth/login', { email, password })).data);

  const register = async (name, email, password) =>
    save((await api.post('/auth/register', { name, email, password })).data);

  // Clear the current session when the user logs out.
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
