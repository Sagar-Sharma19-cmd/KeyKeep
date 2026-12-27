import { apiClient } from "@/lib/api/api-client";
import type { ProjectFields } from "@/features/projects/schemas/project-schema";
import type { Project, ProjectStatus } from "@/features/projects/types";

const organizationPath = (id: string) => `/organizations/${encodeURIComponent(id)}/projects`;
const projectPath = (id: string) => `/projects/${encodeURIComponent(id)}`;

export function fetchProjects(organizationId: string, status: ProjectStatus, signal?: AbortSignal) {
  return apiClient<Project[]>(`${organizationPath(organizationId)}?status=${status}`, { signal });
}

export function fetchProject(projectId: string, signal?: AbortSignal) {
  return apiClient<Project>(projectPath(projectId), { signal });
}

export function createProject(organizationId: string, fields: ProjectFields) {
  return apiClient<Project>(organizationPath(organizationId), {
    method: "POST",
    body: JSON.stringify(fields),
  });
}

export function updateProject(projectId: string, fields: ProjectFields) {
  return apiClient<Project>(projectPath(projectId), { method: "PUT", body: JSON.stringify(fields) });
}

export function changeProjectStatus(projectId: string, status: ProjectStatus) {
  const action = status === "ARCHIVED" ? "archive" : "restore";
  return apiClient<Project>(`${projectPath(projectId)}/${action}`, { method: "POST" });
}
