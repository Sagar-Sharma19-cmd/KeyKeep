import { createStoredValue } from "@/lib/utils/stored-value";

/**
 * Remembers which organization was open last. This is a display preference, never
 * proof of access: the API checks membership on every request.
 */
export const organizationPreference = createStoredValue("activeOrganizationId");

export function clearOrganizationPreference() {
  organizationPreference.set(null);
}
