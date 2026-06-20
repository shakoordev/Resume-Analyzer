import { createContext, useState, useEffect, useContext } from 'react';
import { getUserMe } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    getUserMe()
      .then((data) => setUser(data))
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (token) => {
    localStorage.setItem('token', token);
    getUserMe()
      .then((data) => setUser(data))
      .catch((err) => console.error("Could not fetch user upon login", err));
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

/** @returns {{ user, login, logout, loading }} */
// eslint-disable-next-line react-refresh/only-export-components -- hook paired with provider
export function useAuth() {
  return useContext(AuthContext);
}
