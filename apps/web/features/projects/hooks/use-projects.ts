"use client";

import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeProjectStatus,
  createProject,
  fetchProject,
  fetchProjects,
  updateProject,
} from "@/features/projects/api/projects-api";
import type { ProjectFields } from "@/features/projects/schemas/project-schema";
import type { Project, ProjectStatus } from "@/features/projects/types";

const LISTS_KEY = ["projects", "list"] as const;
const detailKey = (projectId: string | null) => ["projects", "detail", projectId] as const;

// Colleagues can change projects too, so check again when the user returns to the tab.
const FRESHNESS = { staleTime: 1000 * 30, refetchOnWindowFocus: true };

export function useProjects(organizationId: string, status: ProjectStatus = "ACTIVE") {
  return useQuery({
    // The organization is part of the key, so its projects never appear under another one.
    queryKey: [...LISTS_KEY, organizationId, status],
    queryFn: ({ signal }) => fetchProjects(organizationId, status, signal),
    ...FRESHNESS,
  });
}

/** Loads nothing while `projectId` is null. */
export function useProject(projectId: string | null) {
  return useQuery({
    queryKey: detailKey(projectId),
    queryFn: projectId ? ({ signal }) => fetchProject(projectId, signal) : skipToken,
    ...FRESHNESS,
  });
}

/** Every change returns the whole project, which then replaces what is on screen. */
function useProjectChange<Input>(change: (input: Input) => Promise<Project>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: change,
    onSuccess: (project) => {
      queryClient.setQueryData(detailKey(project.id), project);
      return queryClient.invalidateQueries({ queryKey: LISTS_KEY });
    },
  });
}

export function useCreateProject(organizationId: string) {
  return useProjectChange((fields: ProjectFields) => createProject(organizationId, fields));
}

export function useUpdateProject(projectId: string) {
  return useProjectChange((fields: ProjectFields) => updateProject(projectId, fields));
}

export function useChangeProjectStatus(projectId: string) {
  return useProjectChange((status: ProjectStatus) => changeProjectStatus(projectId, status));
}
