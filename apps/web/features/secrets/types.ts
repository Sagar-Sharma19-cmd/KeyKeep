import type { OrganizationRole } from "@/features/organizations/types";

export type SecretStatus = "ACTIVE" | "ARCHIVED";

/** The ids that lead to a secret. The API checks that they belong together. */
export interface EnvironmentPath {
  projectId: string;
  environmentId: string;
}

/** Metadata only. The value comes from `revealSecret`. */
export interface Secret {
  id: string;
  environmentId: string;
  name: string;
  description: string | null;
  status: SecretStatus;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface SecretVersion {
  versionNumber: number;
  /** The version whose value was copied, or null for a new value. */
  restoredFromVersion: number | null;
  createdBy: string;
  createdAt: string;
}

export interface RevealedSecret {
  versionNumber: number;
  value: string;
}

/** What a role may do. These only decide what to show: the API checks every request itself. */
export const canRevealSecrets = (role: OrganizationRole) => role !== "VIEWER";
export const canManageSecrets = (role: OrganizationRole) => role === "OWNER" || role === "ADMIN";
