"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-client";
import {
  createOrganization,
  fetchOrganization,
  fetchOrganizations,
} from "@/features/organizations/api/organizations-api";
import { organizationPreference } from "@/features/organizations/organization-preference";

const LIST_KEY = ["organizations", "list"] as const;

export function useOrganizations() {
  return useQuery({
    queryKey: LIST_KEY,
    queryFn: ({ signal }) => fetchOrganizations(signal),
    // Memberships can change elsewhere, so check again when the user returns to the tab.
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });
}

export function useOrganization(organizationId: string) {
  const queryClient = useQueryClient();

  return useQuery({
    // The id is part of the key, so one organization's data never appears under another.
    queryKey: ["organizations", "detail", organizationId],
    queryFn: async ({ signal }) => {
      try {
        return await fetchOrganization(organizationId, signal);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          // Access was removed. Refreshing the list moves the user to another organization.
          void queryClient.invalidateQueries({ queryKey: LIST_KEY });
        }
        throw error;
      }
    },
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });
}

/** Creates an organization and switches to it. */
export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: LIST_KEY });
      organizationPreference.set(created.id);
    },
  });
}
