// src/contexts/auth-context-definition.ts
import { createContext } from "react";
import type { LoginDto, User } from "../types"; // Adjust path if needed
// Adjust path if needed

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string) => void; // Simplified to just take the new token
  logout: () => void;
  isLoading: boolean;
}

// Create and export the context with an initial undefined value
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
