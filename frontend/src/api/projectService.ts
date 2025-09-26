// src/api/projectService.ts
import api from "./index";
import type { Project } from "../types";

// The DTO for creating a project, matching the backend
export interface CreateProjectDto {
  name: string;
  description?: string;
  collaboratorIds?: string[];
  contentHtml?: string;
  contentCss?: string;
  contentJson?: string;
}

// ... (getProjects function remains here)
export const getProjects = async (): Promise<Project[]> => {
  const response = await api.get<Project[]>("/projects");
  return response.data;
};

export const createProject = async (
  projectData: CreateProjectDto
): Promise<Project> => {
  const response = await api.post<Project>("/projects", projectData);
  return response.data;
};

export const getProjectById = async (projectId: string): Promise<Project> => {
  const response = await api.get<Project>(`/projects/${projectId}`);
  return response.data;
};

// Add functions to save and version
export const saveProjectLatest = async (
  projectId: string,
  content: { contentJson: string; contentHtml: string; contentCss: string }
) => {
  await api.post(`/projects/${projectId}/save-latest`, content);
};

export const createProjectVersion = async (
  projectId: string,
  versionName: string
) => {
  await api.post(`/projects/${projectId}/versions`, { versionName });
};
