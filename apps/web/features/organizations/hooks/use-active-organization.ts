"use client";

import { useSyncExternalStore } from "react";
import { organizationPreference } from "@/features/organizations/organization-preference";
import { useOrganizations } from "@/features/organizations/hooks/use-organizations";

/**
 * The organization the user is working in. The saved id is used only if the server's list
 * contains it. Otherwise the first organization is used, or null if there are none.
 */
export function useActiveOrganization() {
  const query = useOrganizations();
  const savedId = useSyncExternalStore(
    organizationPreference.subscribe,
    organizationPreference.get,
    () => null
  );

  const organizations = query.data ?? [];
  const activeOrganization =
    organizations.find((organization) => organization.id === savedId) ?? organizations[0] ?? null;

  return {
    organizations,
    activeOrganization,
    selectOrganization: (organizationId: string) => organizationPreference.set(organizationId),
    isPending: query.isPending,
    // Only a failed first load is an error. A failed refresh keeps showing the previous list.
    isError: query.isError && !query.data,
    refetch: query.refetch,
  };
}
