"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrganizationDetails, OrganizationLoader } from "@/features/organizations/components/organization-details";
import { useActiveOrganization } from "@/features/organizations/hooks/use-active-organization";
import { showToast } from "@/lib/toast";

export function OrganizationPage({ organizationId }: { organizationId: string }) {
  const { organizations, activeOrganization, selectOrganization } = useActiveOrganization();
  const organization = organizations.find(({ id }) => id === organizationId);

  const actions =
    organization &&
    (organization.id === activeOrganization?.id ? (
      <Badge tone="success">
        <Check className="h-3 w-3" aria-hidden="true" /> Current organization
      </Badge>
    ) : (
      <Button
        onClick={() => {
          selectOrganization(organization.id);
          showToast(`Switched to ${organization.name}`);
        }}
      >
        Switch to this organization
      </Button>
    ));

  return (
    <OrganizationLoader organizationId={organizationId}>
      {(details) => <OrganizationDetails organization={details} actions={actions} />}
    </OrganizationLoader>
  );
}
