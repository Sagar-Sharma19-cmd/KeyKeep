"use client";

import type { ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/api-client";
import { OrganizationFacts } from "@/features/organizations/components/organization-facts";
import { OrganizationHeader } from "@/features/organizations/components/organization-header";
import { OrganizationsError } from "@/features/organizations/components/organizations-error";
import { RoleBadge } from "@/features/organizations/components/role-badge";
import { useOrganization } from "@/features/organizations/hooks/use-organizations";
import type { Organization } from "@/features/organizations/types";

export function OrganizationHeaderSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="cut-corner h-12 w-12 rounded-none" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-6 w-56 max-w-full" />
        <Skeleton className="h-4 w-36" />
      </div>
    </div>
  );
}

function OrganizationDetailsSkeleton() {
  return (
    <div role="status" className="space-y-6 sm:space-y-8">
      <span className="sr-only">Loading organization</span>
      <OrganizationHeaderSkeleton />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Skeleton className="h-64" />
        <Skeleton className="h-36" />
      </div>
    </div>
  );
}

/** Loads one organization and handles every state before it is available. */
export function OrganizationLoader({
  organizationId,
  skeleton = <OrganizationDetailsSkeleton />,
  children,
}: {
  organizationId: string;
  skeleton?: ReactNode;
  children: (organization: Organization) => ReactNode;
}) {
  const { data: organization, error, refetch } = useOrganization(organizationId);

  // Checked before data: after access is removed, previously loaded details must not stay visible.
  if (error instanceof ApiError && error.status === 404) {
    return (
      <OrganizationsError
        message="This organization is no longer available to you."
        onRetry={() => refetch()}
      />
    );
  }

  if (!organization) {
    return error ? (
      <OrganizationsError message="We couldn't load this organization." onRetry={() => refetch()} />
    ) : (
      skeleton
    );
  }

  return children(organization);
}

/** One organization: what identifies it, and your place in it. */
export function OrganizationDetails({
  organization,
  actions,
}: {
  organization: Organization;
  actions?: ReactNode;
}) {
  return (
    <div className="space-y-6 sm:space-y-8">
      <OrganizationHeader organization={organization} actions={actions} />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card aria-labelledby="facts-heading">
          <CardHeader id="facts-heading" title="Details" />
          <OrganizationFacts organization={organization} />
        </Card>
        <Card aria-labelledby="membership-heading">
          <CardHeader id="membership-heading" title="Your membership">
            <span className="pr-2">
              <RoleBadge role={organization.role} />
            </span>
          </CardHeader>
          <p className="p-5 text-body text-muted-foreground">
            {organization.role === "OWNER" || organization.role === "ADMIN"
              ? "You'll be able to invite people and change their roles here. That's in development."
              : "Owners and admins will be able to change your role. That's in development."}
          </p>
        </Card>
      </div>
    </div>
  );
}
