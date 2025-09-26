// src/api/userService.ts
import api from "./index";
import type { User } from "../types";

/**
 * Fetches all users. (Admin-only endpoint)
 */
export const getUsers = async (): Promise<User[]> => {
  const response = await api.get<User[]>("/users");
  return response.data;
};
