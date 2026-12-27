export type OrganizationRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";

/** An organization the signed-in user belongs to, with their role in it. */
export interface Organization {
  id: string;
  name: string;
  slug: string;
  role: OrganizationRole;
  createdAt: string;
}

export const ROLE_LABELS: Record<OrganizationRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
  VIEWER: "Viewer",
};
