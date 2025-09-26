// src/types.ts

// DTO for logging in
export interface LoginDto {
  email: string;
  password: string;
}

// User object received from the backend
export interface User {
  id: string;
  email: string;
  role: "ADMIN" | "COLLABORATOR";
}

// Project object from the backend
export interface Project {
  id: string;
  name: string;
  description?: string;
  collaborators: User[];
  updatedAt: Date;
  contentJson: string;
  contentHtml: string;
  contentCss: string;
}
