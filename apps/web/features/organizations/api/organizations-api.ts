import { apiClient } from "@/lib/api/api-client";
import type { Organization } from "@/features/organizations/types";

export function fetchOrganizations(signal?: AbortSignal) {
  return apiClient<Organization[]>("/organizations", { signal });
}

export function fetchOrganization(organizationId: string, signal?: AbortSignal) {
  return apiClient<Organization>(`/organizations/${encodeURIComponent(organizationId)}`, { signal });
}

export function createOrganization(name: string) {
  return apiClient<{ id: string }>("/organizations", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}
