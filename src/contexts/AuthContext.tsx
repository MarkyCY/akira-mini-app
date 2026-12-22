"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { fetchUser, login as serverLogin } from '@/contexts/ServerActions';
import { verifUser } from '@/components/tg/verifUser';

interface AuthContextType {
  user: any;
  login: (initData: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = Cookies.get('token');
    if (token) {
      fetchUser(token)
        .then(setUser)
        .catch((error) => {
          console.error(error);
          Cookies.remove('token');
        });
    }
  }, []);

  const login = async (initData: string) => {
    try {
      const params = new URLSearchParams(initData);
      const rawUser = params.get('user');
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;
      const userId = parsedUser?.id;

      if (typeof userId === 'number') {
        const registered = await verifUser(userId);
        if (registered.ok === false) {
          throw new Error("No eres miembro del grupo");
        }
      }

      const result = await serverLogin(initData);
      if (!result.success || !result.accessToken) {
        throw new Error(result.message || "Error en la autenticación");
      }
      Cookies.set('token', result.accessToken);
      const userData = await fetchUser(result.accessToken);
      setUser(userData);
      return { success: true, message: 'Autenticación exitosa' };
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const logout = () => {
    setUser(null);
    Cookies.remove('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
