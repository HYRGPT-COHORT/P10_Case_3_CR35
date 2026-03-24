import { createContext, useState, useEffect } from 'react';
import { loginUser } from '../services/userService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (email, password, role) => {
    try {
      const response = await loginUser(email, password, role);
      if (response.status === 200) {
        const payload = response?.data?.data ?? response?.data ?? null;
        const userData = payload?.user ?? payload;
        const authToken =
          payload?.token ??
          payload?.accessToken ??
          payload?.jwtToken ??
          userData?.token ??
          userData?.accessToken ??
          userData?.jwtToken;

        if (authToken) {
          localStorage.setItem('authToken', authToken);
        }

        setUser(userData);
        return { status: 'success', data: userData };
      }
      return { status: 'error', message: response.data.message || 'Login failed' };
    } catch (error) {
      return {
        status: 'error',
        message: error.response?.data?.message || 'Login failed. Please try again.'
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
