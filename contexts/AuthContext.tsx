'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '@/types';
import toast from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Hydration-safe: read localStorage only after mount on the client
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');

      if (users.find((u: User & { password: string }) => u.email === email)) {
        toast.error('Email sudah terdaftar');
        return false;
      }

      const newUser: User & { password: string } = {
        id: Date.now().toString(),
        email,
        name,
        password,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));

      const { password: _pwd, ...userWithoutPassword } = newUser;
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));

      toast.success('Registrasi berhasil!');
      return true;
    } catch {
      toast.error('Terjadi kesalahan saat registrasi');
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = users.find((u: User & { password: string }) =>
        u.email === email && u.password === password
      );

      if (!foundUser) {
        toast.error('Email atau password salah');
        return false;
      }

      const { password: _pwd, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));

      toast.success('Login berhasil!');
      return true;
    } catch {
      toast.error('Terjadi kesalahan saat login');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.success('Logout berhasil!');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading: false }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
