import { useEffect, useState } from 'react';
import { authService } from '../services/api';
import { AuthContext } from './AuthContext.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem('geoassist_token'))
  );

  useEffect(() => {
    async function loadUser() {
      if (!localStorage.getItem('geoassist_token')) {
        setLoading(false);
        return;
      }

      try {
        const response = await authService.me();
        setUser(response.data);
      } catch {
        localStorage.removeItem('geoassist_token');
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    localStorage.setItem('geoassist_token', response.data.token);
    setUser(response.data.user);
    return response.data.user;
  };

  const logout = () => {
    localStorage.removeItem('geoassist_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
