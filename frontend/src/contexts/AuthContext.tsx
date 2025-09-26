// src/contexts/AuthContext.tsx
import React, { useState, useEffect, ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { type User } from '../types';
import { AuthContext } from './AuthContextDefinition';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('accessToken'));
  const [isLoading, setIsLoading] = useState(true);

  // This useEffect is perfect for the INITIAL page load. It checks localStorage.
  useEffect(() => {
    const tokenFromStorage = localStorage.getItem('accessToken');
    if (tokenFromStorage) {
      try {
        const decodedToken: { sub: string; email: string; role: 'ADMIN' | 'COLLABORATOR' } = jwtDecode(tokenFromStorage);
        setUser({ id: decodedToken.sub, email: decodedToken.email, role: decodedToken.role });
        setToken(tokenFromStorage);
      } catch (error) {
        console.error("Invalid token on initial load:", error);
        localStorage.removeItem('accessToken');
      }
    }
    setIsLoading(false);
  }, []); // Run only once on initial mount

  const logout = () => {
    localStorage.removeItem('accessToken');
    setToken(null);
    setUser(null);
  };

  // --- THE FIX IS HERE ---
  // This function now handles everything needed for a new login event.
  const login = (newToken: string) => {
    try {
      // Decode the token and set the user state *immediately*
      const decodedToken: { sub: string; email: string; role: 'ADMIN' | 'COLLABORATOR' } = jwtDecode(newToken);
      setUser({ id: decodedToken.sub, email: decodedToken.email, role: decodedToken.role });
      
      // Set the token in state and localStorage
      setToken(newToken);
      localStorage.setItem('accessToken', newToken);
    } catch (error) {
        console.error("Failed to decode token on login:", error);
        // If decoding fails, ensure we are logged out.
        logout();
    }
  };

  const value = { user, token, login, logout, isLoading };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};