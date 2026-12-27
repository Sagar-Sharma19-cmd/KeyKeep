import type { OrganizationRole } from "@/features/organizations/types";

export type ProjectStatus = "ACTIVE" | "ARCHIVED";

export interface Environment {
  id: string;
  name: string;
  slug: string;
  displayOrder: number;
  createdAt: string;
}

/** A project as seen by the signed-in user. `role` is their role in its organization. */
export interface Project {
  id: string;
  organizationId: string;
  organizationName: string;
  role: OrganizationRole;
  name: string;
  slug: string;
  description: string | null;
  status: ProjectStatus;
  environments: Environment[];
  createdAt: string;
  updatedAt: string;
}

/** What a role may do. These only decide what to show: the API checks every request itself. */
export const canEditProjects = (role: OrganizationRole) => role !== "VIEWER";
export const canArchiveProjects = (role: OrganizationRole) => role === "OWNER" || role === "ADMIN";
